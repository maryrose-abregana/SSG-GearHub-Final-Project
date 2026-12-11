import { useEffect, useMemo, useRef, useState } from 'react';
import Icon from '../../components/Icon';
import { apiRequest, getApiErrorMessage, isPreviewMode } from '../../api';
import { statusClassName } from '../../requestHelpers';
import './EquipmentManagement.css';

const MAX_EQUIPMENT_IMAGE_SIZE = 5 * 1024 * 1024;
const EQUIPMENT_IMAGE_TYPES = {
    png: 'image/png',
    jpg: 'image/jpeg',
    jpeg: 'image/jpeg',
    webp: 'image/webp',
};

const validateEquipmentImage = (file) => {
    if (!file) return 'Choose an image file.';
    if (file.size <= 0 || file.size > MAX_EQUIPMENT_IMAGE_SIZE) {
        return 'Equipment images must be larger than 0 bytes and 5 MB or smaller.';
    }

    const extension = file.name.split('.').pop()?.toLowerCase();
    const expectedType = EQUIPMENT_IMAGE_TYPES[extension];
    if (!expectedType || (file.type && file.type !== expectedType)) {
        return 'Choose a PNG, JPG, JPEG, or WebP image.';
    }

    return '';
};

const uploadEquipmentImage = async (file, token) => {
    const formData = new FormData();
    formData.append('file', file);
    const result = await apiRequest('/equipment/images', {
        method: 'POST',
        token,
        body: formData,
    });
    if (typeof result?.imageUrl !== 'string' || !result.imageUrl.trim()) {
        throw new Error('The image upload did not return an image URL. Please try again.');
    }
    return result.imageUrl;
};

const nextEquipmentId = (equipment) => {
    const largestId = equipment.reduce((largest, item) => {
        const suffix = String(item.equipmentId || '').match(/(\d+)$/)?.[1];
        return Math.max(largest, Number(suffix || 0));
    }, 0);
    return `EQ-${String(largestId + 1).padStart(3, '0')}`;
};

const createEquipmentForm = (equipment) => ({
    equipmentId: nextEquipmentId(equipment),
    name: '',
    category: '',
    totalStock: '1',
    condition: 'Good',
    description: '',
});

const editEquipmentForm = (item) => ({
    name: item?.name || '',
    category: item?.category || '',
    totalStock: String(item?.totalStock ?? ''),
    availableStock: String(item?.availableStock ?? ''),
    repairStock: String(item?.repairStock ?? ''),
    condition: item?.condition || 'Not tracked',
    description: item?.description || '',
});

const getEquipmentBreakdown = (item, requests) => {
    const relatedRequests = requests.filter((request) => request.equipmentId === item.equipmentId);
    const reserved = relatedRequests
        .filter((request) => String(request.status || '').toLowerCase() === 'approved')
        .reduce((total, request) => total + Number(request.quantity || 0), 0);
    const borrowed = relatedRequests
        .filter((request) => ['borrowed', 'return requested'].includes(String(request.status || '').toLowerCase()))
        .reduce((total, request) => total + Number(request.quantity || 0), 0);

    return {
        reserved,
        borrowed,
        repair: Number.isFinite(Number(item.repairStock)) ? Number(item.repairStock) : null,
    };
};

const getEquipmentStatus = (item, breakdown) => {
    if (breakdown.repair > 0) return 'Repair';
    if (breakdown.reserved > 0) return 'Reserved';
    if (breakdown.borrowed > 0) return 'Borrowed';
    if (Number(item.availableStock || 0) > 0) return 'Available';
    return 'Unavailable';
};

const EquipmentManagement = ({
    equipment,
    onEquipmentChange,
    requests,
    token,
}) => {
    const [selectedId, setSelectedId] = useState(equipment[0]?.equipmentId || '');
    const [addForm, setAddForm] = useState(() => createEquipmentForm(equipment));
    const [editForm, setEditForm] = useState(() => editEquipmentForm(equipment[0]));
    const [search, setSearch] = useState('');
    const [categoryFilter, setCategoryFilter] = useState('All categories');
    const [availabilityFilter, setAvailabilityFilter] = useState('All availability');
    const [statusFilter, setStatusFilter] = useState('All statuses');
    const [conditionFilter, setConditionFilter] = useState('All conditions');
    const [successMessage, setSuccessMessage] = useState('');
    const [errorMessage, setErrorMessage] = useState('');
    const [archiveState, setArchiveState] = useState('');
    const [submitting, setSubmitting] = useState(false);
    const [addImageFile, setAddImageFile] = useState(null);
    const [addImagePreview, setAddImagePreview] = useState('');
    const [editImageFile, setEditImageFile] = useState(null);
    const [editImagePreview, setEditImagePreview] = useState('');
    const addFormRef = useRef(null);
    const addImageInputRef = useRef(null);
    const editImageInputRef = useRef(null);

    useEffect(() => {
        if (!addImageFile) {
            setAddImagePreview('');
            return undefined;
        }
        const previewUrl = URL.createObjectURL(addImageFile);
        setAddImagePreview(previewUrl);
        return () => URL.revokeObjectURL(previewUrl);
    }, [addImageFile]);

    useEffect(() => {
        if (!editImageFile) {
            setEditImagePreview('');
            return undefined;
        }
        const previewUrl = URL.createObjectURL(editImageFile);
        setEditImagePreview(previewUrl);
        return () => URL.revokeObjectURL(previewUrl);
    }, [editImageFile]);

    const selectedEquipment = equipment.find((item) => item.equipmentId === selectedId);
    const selectedBreakdown = selectedEquipment
        ? getEquipmentBreakdown(selectedEquipment, requests)
        : { reserved: 0, borrowed: 0, repair: null };
    const categories = [...new Set(equipment.map((item) => item.category).filter(Boolean))];
    const hasRepairData = equipment.length > 0 && equipment.every((item) => Number.isFinite(Number(item.repairStock)));

    const inventory = useMemo(() => equipment.map((item) => {
        const breakdown = getEquipmentBreakdown(item, requests);
        const status = getEquipmentStatus(item, breakdown);

        return {
            ...item,
            ...breakdown,
            conditionLabel: item.condition || 'Not tracked',
            status,
        };
    }), [equipment, requests]);

    const filteredInventory = inventory.filter((item) => {
        const query = search.trim().toLowerCase();
        const matchesSearch = !query || [
            item.equipmentId,
            item.name,
            item.category,
        ].some((value) => String(value || '').toLowerCase().includes(query));
        const matchesCategory = categoryFilter === 'All categories' || item.category === categoryFilter;
        const matchesAvailability = availabilityFilter === 'All availability'
            || (availabilityFilter === 'Available' && Number(item.availableStock) > 0)
            || (availabilityFilter === 'Unavailable' && Number(item.availableStock) <= 0);
        const matchesStatus = statusFilter === 'All statuses' || item.status === statusFilter;
        const matchesCondition = conditionFilter === 'All conditions' || item.conditionLabel === conditionFilter;

        return matchesSearch && matchesCategory && matchesAvailability && matchesStatus && matchesCondition;
    });

    const totalStock = inventory.reduce((total, item) => total + Number(item.totalStock || 0), 0);
    const availableStock = inventory.reduce((total, item) => total + Number(item.availableStock || 0), 0);
    const borrowedStock = inventory.reduce((total, item) => total + item.borrowed, 0);
    const reservedStock = inventory.reduce((total, item) => total + item.reserved, 0);
    const repairStock = hasRepairData
        ? inventory.reduce((total, item) => total + Number(item.repair || 0), 0)
        : '—';

    const metrics = [
        { label: 'Total stock units', value: totalStock, detail: `${equipment.length} inventory records`, icon: 'equipment', color: '' },
        { label: 'Available', value: availableStock, detail: 'Ready for reservation or release', icon: 'check', color: 'teal' },
        { label: 'Borrowed', value: borrowedStock, detail: 'Active borrowing units', icon: 'records', color: 'blue' },
        { label: 'Repair', value: repairStock, detail: hasRepairData ? 'Damaged or under maintenance' : 'Not tracked by API', icon: 'alert', color: 'gold' },
        { label: 'Reserved', value: reservedStock, detail: 'Pending release after approval', icon: 'clock', color: '' },
    ];

    const selectEquipment = (item) => {
        setSelectedId(item.equipmentId);
        setEditForm(editEquipmentForm(item));
        clearEditImageSelection();
        setErrorMessage('');
        setArchiveState('');
    };

    const setAddField = (field) => (event) => {
        setAddForm((current) => ({ ...current, [field]: event.target.value }));
    };

    const setEditField = (field) => (event) => {
        setEditForm((current) => ({ ...current, [field]: event.target.value }));
    };

    const handleImageSelection = (event, setImageFile) => {
        const file = event.target.files?.[0];
        if (!file) return;

        const validationMessage = validateEquipmentImage(file);
        if (validationMessage) {
            setErrorMessage(validationMessage);
            event.target.value = '';
            return;
        }

        setErrorMessage('');
        setImageFile(file);
    };

    const clearAddImage = () => {
        setAddImageFile(null);
        if (addImageInputRef.current) addImageInputRef.current.value = '';
    };

    const clearEditImageSelection = () => {
        setEditImageFile(null);
        if (editImageInputRef.current) editImageInputRef.current.value = '';
    };

    const handleAddEquipment = async (event) => {
        event.preventDefault();
        setErrorMessage('');
        setSuccessMessage('');
        setArchiveState('');

        const newId = addForm.equipmentId.trim();
        const name = addForm.name.trim();
        const category = addForm.category.trim();
        const quantity = Number(addForm.totalStock);
        if (!newId || !name || !category || !Number.isInteger(quantity) || quantity <= 0) {
            setErrorMessage('Enter a unique ID, name, category, and a positive whole-number quantity.');
            return;
        }
        if (equipment.some((item) => item.equipmentId.toLowerCase() === newId.toLowerCase())) {
            setErrorMessage('That equipment ID already exists. Choose a different ID.');
            return;
        }

        setSubmitting(true);
        try {
            const imageUrl = addImageFile && !isPreviewMode
                ? await uploadEquipmentImage(addImageFile, token)
                : null;
            const createdItem = isPreviewMode
                ? {
                    equipmentId: newId,
                    name,
                    category,
                    totalStock: quantity,
                    availableStock: quantity,
                    repairStock: 0,
                    condition: addForm.condition,
                    description: addForm.description.trim(),
                    imageUrl: null,
                }
                : await apiRequest('/equipment', {
                    method: 'POST',
                    token,
                    body: {
                        equipmentId: newId,
                        name,
                        category,
                        totalStock: quantity,
                        description: addForm.description.trim() || null,
                        imageUrl,
                    },
                });

            onEquipmentChange(createdItem, 'add');
            setAddForm(createEquipmentForm([...equipment, createdItem]));
            clearAddImage();
            setSuccessMessage(`${createdItem.equipmentId} was added to the inventory.`);
        } catch (requestError) {
            setErrorMessage(getApiErrorMessage(requestError));
        } finally {
            setSubmitting(false);
        }
    };

    const handleUpdateEquipment = async (event) => {
        event.preventDefault();
        if (!selectedEquipment) return;
        setErrorMessage('');
        setSuccessMessage('');
        setArchiveState('');

        const name = editForm.name.trim();
        const category = editForm.category.trim();
        const quantity = Number(editForm.totalStock);
        const repair = selectedBreakdown.repair ?? 0;
        const requiredStock = selectedEquipment.totalStock - selectedEquipment.availableStock;
        const trackedStock = selectedBreakdown.reserved + selectedBreakdown.borrowed + repair;
        const minimumStock = Math.max(requiredStock, trackedStock);

        if (!name || !category || !Number.isInteger(quantity) || quantity <= 0) {
            setErrorMessage('Enter a name, category, and a positive whole-number quantity.');
            return;
        }
        if (quantity < minimumStock) {
            setErrorMessage(`Total quantity cannot be lower than the ${minimumStock} reserved, borrowed, or repair unit(s).`);
            return;
        }

        setSubmitting(true);
        try {
            const imageUrl = editImageFile && !isPreviewMode
                ? await uploadEquipmentImage(editImageFile, token)
                : selectedEquipment.imageUrl || null;
            const updatedItem = isPreviewMode
                ? {
                    ...selectedEquipment,
                    name,
                    category,
                    totalStock: quantity,
                    availableStock: quantity - trackedStock,
                    repairStock: Number(editForm.repairStock || 0),
                    condition: editForm.condition,
                    description: editForm.description.trim(),
                    imageUrl,
                }
                : await apiRequest(`/equipment/${encodeURIComponent(selectedEquipment.equipmentId)}`, {
                    method: 'PUT',
                    token,
                    body: {
                        name,
                        category,
                        owner: selectedEquipment.owner || null,
                        totalStock: quantity,
                        description: editForm.description.trim() || null,
                        imageUrl,
                    },
                });

            onEquipmentChange(updatedItem, 'update');
            setEditForm(editEquipmentForm(updatedItem));
            clearEditImageSelection();
            setSuccessMessage(`${selectedEquipment.equipmentId} was updated successfully.`);
        } catch (requestError) {
            setErrorMessage(getApiErrorMessage(requestError));
        } finally {
            setSubmitting(false);
        }
    };

    const handleArchiveRequest = () => {
        if (!selectedEquipment) return;
        setErrorMessage('');
        const blocked = selectedBreakdown.reserved > 0
            || selectedBreakdown.borrowed > 0
            || (selectedBreakdown.repair || 0) > 0;
        setArchiveState(blocked ? 'blocked' : 'confirm');
    };

    const handleConfirmArchive = async () => {
        if (!selectedEquipment || archiveState !== 'confirm') return;
        setSubmitting(true);
        setErrorMessage('');
        setSuccessMessage('');

        try {
            if (!isPreviewMode) {
                await apiRequest(`/equipment/${encodeURIComponent(selectedEquipment.equipmentId)}/archive`, {
                    method: 'PATCH',
                    token,
                });
            }

            onEquipmentChange(selectedEquipment, 'archive');
            setSelectedId('');
            setEditForm(editEquipmentForm(null));
            setArchiveState('');
            setSuccessMessage(`${selectedEquipment.equipmentId} was archived.`);
        } catch (requestError) {
            setErrorMessage(getApiErrorMessage(requestError));
        } finally {
            setSubmitting(false);
        }
    };

    const handleResetAdd = () => {
        setAddForm(createEquipmentForm(equipment));
        clearAddImage();
        setErrorMessage('');
    };

    return (
        <div className="equipment-page">
            <div className="admin-page-heading">
                <div>
                    <h1>Equipment Management</h1>
                    <p>Manage inventory, equipment availability, and condition.</p>
                </div>
                <span className="admin-date-note">
                    {isPreviewMode ? 'Sample environment' : 'Live records'} · Snapshot as of {new Intl.DateTimeFormat('en', { dateStyle: 'medium' }).format(new Date())}
                </span>
            </div>

            {isPreviewMode ? (
                <p className="admin-data-banner" role="status">
                    Preview mode: equipment changes update sample data only and are not saved.
                </p>
            ) : (
                <p className="admin-data-banner" role="status">
                    Equipment name, category, total stock, and notes are saved to the API. Condition and repair tracking are not supported by the current backend.
                </p>
            )}

            {metrics.length > 0 && (
                <section className="equipment-metric-grid" aria-label="Equipment summary">
                    {metrics.map((metric) => (
                        <article className="admin-metric-card equipment-metric-card" key={metric.label}>
                            <div className={`admin-metric-icon ${metric.color}`}>
                                <Icon name={metric.icon} size={20} />
                            </div>
                            <div>
                                <div className="admin-metric-label">{metric.label}</div>
                                <div className="admin-metric-value">{metric.value}</div>
                                <small>{metric.detail}</small>
                            </div>
                        </article>
                    ))}
                </section>
            )}

            <section className="admin-panel equipment-list-panel" aria-label="Equipment inventory">
                <div className="admin-panel-header equipment-list-heading">
                    <div>
                        <h2>{isPreviewMode ? 'Preview inventory' : 'Equipment inventory'}</h2>
                        <span>{equipment.length} equipment types · {filteredInventory.length} records shown</span>
                    </div>
                    <div className="equipment-heading-actions">
                        <span className="equipment-record-count">{equipment.length} records</span>
                        <button
                            onClick={() => addFormRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' })}
                            type="button"
                        >
                            + Add Equipment
                        </button>
                    </div>
                </div>
                <div className="equipment-filter-toolbar">
                    <label className="request-search equipment-search">
                        <Icon name="search" size={16} />
                        <span className="visually-hidden">Search inventory</span>
                        <input
                            onChange={(event) => setSearch(event.target.value)}
                            placeholder="Search equipment..."
                            type="search"
                            value={search}
                        />
                    </label>
                    <label>
                        <span className="visually-hidden">Filter by category</span>
                        <select onChange={(event) => setCategoryFilter(event.target.value)} value={categoryFilter}>
                            <option>All categories</option>
                            {categories.map((category) => <option key={category}>{category}</option>)}
                        </select>
                    </label>
                    <label>
                        <span className="visually-hidden">Filter by availability</span>
                        <select onChange={(event) => setAvailabilityFilter(event.target.value)} value={availabilityFilter}>
                            <option>All availability</option>
                            <option>Available</option>
                            <option>Unavailable</option>
                        </select>
                    </label>
                    <label>
                        <span className="visually-hidden">Filter by status</span>
                        <select onChange={(event) => setStatusFilter(event.target.value)} value={statusFilter}>
                            <option>All statuses</option>
                            <option>Available</option>
                            <option>Reserved</option>
                            <option>Borrowed</option>
                            <option>Repair</option>
                            <option>Unavailable</option>
                        </select>
                    </label>
                    <label>
                        <span className="visually-hidden">Filter by condition</span>
                        <select onChange={(event) => setConditionFilter(event.target.value)} value={conditionFilter}>
                            <option>All conditions</option>
                            {[...new Set(inventory.map((item) => item.conditionLabel))].map((condition) => (
                                <option key={condition}>{condition}</option>
                            ))}
                        </select>
                    </label>
                </div>

                <div className="request-table-wrap equipment-table-wrap">
                    <table className="request-table equipment-table">
                        <thead>
                            <tr>
                                <th>Equipment ID</th>
                                <th>Name</th>
                                <th>Category</th>
                                <th>Total</th>
                                <th>Available</th>
                                <th>Reserved</th>
                                <th>Borrowed</th>
                                <th>Repair</th>
                                <th>Status</th>
                                <th>Condition</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredInventory.map((item) => (
                                <tr className={selectedId === item.equipmentId ? 'is-selected' : ''} key={item.equipmentId}>
                                    <td><strong>{item.equipmentId}</strong></td>
                                    <td>{item.name}</td>
                                    <td>{item.category}</td>
                                    <td>{item.totalStock}</td>
                                    <td>{item.availableStock}</td>
                                    <td>{item.reserved}</td>
                                    <td>{item.borrowed}</td>
                                    <td>{item.repair ?? '—'}</td>
                                    <td><span className={`admin-status ${statusClassName(item.status)}`}>{item.status}</span></td>
                                    <td><span className={`equipment-condition ${statusClassName(item.conditionLabel)}`}>{item.conditionLabel}</span></td>
                                    <td>
                                        <div className="equipment-row-actions">
                                            <button className="request-view-button" onClick={() => selectEquipment(item)} type="button">Edit</button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                            {filteredInventory.length === 0 && (
                                <tr>
                                    <td colSpan="11">
                                        <div className="request-empty-row">
                                            <strong>{equipment.length === 0 ? 'No equipment records yet' : 'No equipment matches these filters'}</strong>
                                            <span>{equipment.length === 0
                                                ? 'Add equipment to begin building the inventory.'
                                                : 'Try changing the search or filters.'}</span>
                                        </div>
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
                <div className="equipment-inventory-note">
                    Inventory total = available + reserved + borrowed + repair.
                </div>
            </section>

            {(successMessage || errorMessage) && (
                <div className={errorMessage ? 'request-inline-error' : 'request-inline-success'} role={errorMessage ? 'alert' : 'status'}>
                    <Icon name={errorMessage ? 'alert' : 'check'} size={17} />
                    {errorMessage || successMessage}
                </div>
            )}

            <section className="admin-panel equipment-forms-panel">
                <div className="admin-panel-header">
                    <div>
                        <h2>Add/Edit equipment</h2>
                        <span>Update equipment details and check inventory totals.</span>
                    </div>
                    <span className="equipment-record-count">{isPreviewMode ? 'Preview data' : 'Live data'}</span>
                </div>

                <div className="equipment-forms-grid">
                    <form className="equipment-form-card" onSubmit={handleAddEquipment} ref={addFormRef}>
                        <div className="equipment-form-heading">
                            <h3>Add Equipment</h3>
                            <span className="equipment-draft-badge">Draft</span>
                        </div>
                        <label className="equipment-field">
                            <span>Equipment ID</span>
                            <input maxLength="50" onChange={setAddField('equipmentId')} required value={addForm.equipmentId} />
                        </label>
                        <label className="equipment-field">
                            <span>Name</span>
                            <input maxLength="250" onChange={setAddField('name')} placeholder="Enter equipment name" required value={addForm.name} />
                        </label>
                        <label className="equipment-field">
                            <span>Category</span>
                            <input maxLength="100" onChange={setAddField('category')} placeholder="e.g. Audio-Visual" required value={addForm.category} />
                        </label>
                        <label className="equipment-field">
                            <span>Total quantity</span>
                            <input min="1" onChange={setAddField('totalStock')} required type="number" value={addForm.totalStock} />
                        </label>
                        <label className="equipment-field">
                            <span>Condition <small>{isPreviewMode ? '' : 'Preview only'}</small></span>
                            <select disabled={!isPreviewMode} onChange={setAddField('condition')} value={addForm.condition}>
                                <option>Good</option>
                                <option>Needs attention</option>
                                <option>Damaged</option>
                            </select>
                        </label>
                        <label className="equipment-field">
                            <span>Notes</span>
                            <textarea onChange={setAddField('description')} placeholder="Add equipment notes" rows="3" value={addForm.description} />
                        </label>
                        <div className="equipment-image-upload">
                            <label className="equipment-field" htmlFor="add-equipment-image">
                                <span>Equipment Image <small>Optional · PNG, JPG, JPEG, or WebP · up to 5 MB</small></span>
                                <input
                                    ref={addImageInputRef}
                                    id="add-equipment-image"
                                    type="file"
                                    accept=".png,.jpg,.jpeg,.webp,image/png,image/jpeg,image/webp"
                                    disabled={submitting}
                                    onChange={(event) => handleImageSelection(event, setAddImageFile)}
                                />
                            </label>
                            {addImagePreview && (
                                <div className="equipment-image-preview">
                                    <img src={addImagePreview} alt="Preview of the selected equipment" />
                                    <button className="request-cancel-button" onClick={clearAddImage} type="button">
                                        Remove selected image
                                    </button>
                                </div>
                            )}
                        </div>
                        <div className="equipment-form-actions">
                            <button className="request-cancel-button" onClick={handleResetAdd} type="button">Cancel</button>
                            <button className="request-action-button" disabled={submitting} type="submit">
                                {submitting ? 'Adding…' : 'Add Equipment'}
                            </button>
                        </div>
                    </form>

                    <form className="equipment-form-card" onSubmit={handleUpdateEquipment}>
                        <div className="equipment-form-heading">
                            <h3>Edit Equipment</h3>
                            <span className="equipment-draft-badge">Editing</span>
                        </div>
                        {selectedEquipment ? (
                            <>
                                <label className="equipment-field">
                                    <span>Equipment ID</span>
                                    <input readOnly value={selectedEquipment.equipmentId} />
                                </label>
                                <label className="equipment-field">
                                    <span>Name</span>
                                    <input maxLength="250" onChange={setEditField('name')} required value={editForm.name} />
                                </label>
                                <label className="equipment-field">
                                    <span>Category</span>
                                    <input maxLength="100" onChange={setEditField('category')} required value={editForm.category} />
                                </label>
                                <label className="equipment-field">
                                    <span>Total quantity</span>
                                    <input min="1" onChange={setEditField('totalStock')} required type="number" value={editForm.totalStock} />
                                </label>
                                <div className="equipment-stock-fields">
                                    <label className="equipment-field">
                                        <span>Available</span>
                                        <input readOnly value={selectedEquipment.availableStock} />
                                    </label>
                                    <label className="equipment-field">
                                        <span>Borrowed</span>
                                        <input readOnly value={selectedBreakdown.borrowed} />
                                    </label>
                                    <label className="equipment-field">
                                        <span>Repair</span>
                                        <input readOnly value={selectedBreakdown.repair ?? 'Not tracked'} />
                                    </label>
                                </div>
                                <label className="equipment-field">
                                    <span>Condition <small>{isPreviewMode ? '' : 'Preview only'}</small></span>
                                    <select disabled={!isPreviewMode} onChange={setEditField('condition')} value={editForm.condition}>
                                        <option>Good</option>
                                        <option>Needs attention</option>
                                        <option>Damaged</option>
                                        <option>Not tracked</option>
                                    </select>
                                </label>
                                <label className="equipment-field">
                                    <span>Notes</span>
                                    <textarea onChange={setEditField('description')} placeholder="Add equipment notes" rows="3" value={editForm.description} />
                                </label>
                                <div className="equipment-image-upload">
                                    <label className="equipment-field" htmlFor="edit-equipment-image">
                                        <span>Equipment Image <small>Replace image · PNG, JPG, JPEG, or WebP · up to 5 MB</small></span>
                                        <input
                                            ref={editImageInputRef}
                                            id="edit-equipment-image"
                                            type="file"
                                            accept=".png,.jpg,.jpeg,.webp,image/png,image/jpeg,image/webp"
                                            disabled={submitting}
                                            onChange={(event) => handleImageSelection(event, setEditImageFile)}
                                        />
                                    </label>
                                    <div className="equipment-image-preview">
                                        {(editImagePreview || selectedEquipment.imageUrl) ? (
                                            <img
                                                src={editImagePreview || selectedEquipment.imageUrl}
                                                alt={`Preview of ${selectedEquipment.name}`}
                                            />
                                        ) : (
                                            <span>No saved equipment image.</span>
                                        )}
                                        {editImageFile && (
                                            <button className="request-cancel-button" onClick={clearEditImageSelection} type="button">
                                                Keep saved image
                                            </button>
                                        )}
                                    </div>
                                </div>
                                <div className="equipment-form-actions">
                                    <button className="request-cancel-button" onClick={handleArchiveRequest} type="button">Archive</button>
                                    <button className="request-action-button" disabled={submitting} type="submit">
                                        {submitting ? 'Saving…' : 'Update Equipment'}
                                    </button>
                                </div>
                            </>
                        ) : (
                            <div className="request-empty-row equipment-no-selection">
                                <strong>Select an equipment record</strong>
                                <span>Choose View or Edit from the inventory list.</span>
                            </div>
                        )}
                    </form>
                </div>
            </section>

            <section className="equipment-feedback-grid" aria-label="Equipment feedback states">
                <article className="equipment-feedback-card success">
                    <div className="equipment-feedback-heading">
                        <strong>Success feedback</strong>
                        <span>Success</span>
                    </div>
                    <p>{successMessage || 'Saved equipment changes will be confirmed here.'}</p>
                </article>
                <article className={`equipment-feedback-card ${errorMessage ? 'error' : 'neutral'}`}>
                    <div className="equipment-feedback-heading">
                        <strong>Validation feedback</strong>
                        <span>{errorMessage ? 'Error' : 'Ready'}</span>
                    </div>
                    <p>{errorMessage || 'Total quantity must cover available, reserved, borrowed, and repair units.'}</p>
                </article>
                <article className={`equipment-feedback-card ${archiveState === 'blocked' ? 'error' : archiveState === 'confirm' ? 'warning' : 'neutral'}`}>
                    <div className="equipment-feedback-heading">
                        <strong>Archive confirmation</strong>
                        <span>{archiveState === 'blocked' ? 'Blocked' : archiveState === 'confirm' ? 'Confirm' : 'Ready'}</span>
                    </div>
                    <p>
                        {archiveState === 'blocked'
                            ? 'Cannot archive equipment while it is reserved, borrowed, or under repair.'
                            : archiveState === 'confirm'
                                ? `Archive ${selectedEquipment?.name || 'this equipment'}? This removes it from the active inventory.`
                                : 'Equipment with active reservations, borrowings, or repairs cannot be archived.'}
                    </p>
                    {archiveState && (
                        <div className="equipment-archive-actions">
                            <button
                                className="request-cancel-button"
                                onClick={() => setArchiveState('')}
                                type="button"
                            >
                                Cancel
                            </button>
                            {archiveState === 'confirm' && (
                                <button
                                    className="request-action-button"
                                    disabled={submitting}
                                    onClick={handleConfirmArchive}
                                    type="button"
                                >
                                    {submitting ? 'Archiving…' : 'Confirm archive'}
                                </button>
                            )}
                        </div>
                    )}
                </article>
            </section>
        </div>
    );
};

export default EquipmentManagement;
