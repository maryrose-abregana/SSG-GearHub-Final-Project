import { useEffect, useState } from 'react';
import ProjectorImage from '../../assets/projector.svg';
import CameraImage from '../../assets/Camera.svg';
import LaptopImage from '../../assets/Laptop.svg';
import ExtensionCordImage from '../../assets/Extension Cord.svg';

const LOCAL_EQUIPMENT_IMAGES = [
  { keyword: 'extension cord', image: ExtensionCordImage },
  { keyword: 'projector', image: ProjectorImage },
  { keyword: 'camera', image: CameraImage },
  { keyword: 'laptop', image: LaptopImage },
];

export function getLocalEquipmentImage(name) {
  const normalizedName = String(name || '')
    .toLowerCase()
    .replace(/[_-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  return LOCAL_EQUIPMENT_IMAGES.find(({ keyword }) => normalizedName.includes(keyword))?.image || '';
}

export default function EquipmentImage({ name, imageUrl, className = '', fallbackClassName = className }) {
  const localImage = getLocalEquipmentImage(name);
  const [source, setSource] = useState(() => imageUrl || localImage);
  const [unavailable, setUnavailable] = useState(false);

  useEffect(() => {
    setSource(imageUrl || localImage);
    setUnavailable(false);
  }, [imageUrl, localImage]);

  if (!source || unavailable) {
    return (
      <span
        className={fallbackClassName}
        role="img"
        aria-label={`Image unavailable for ${name || 'equipment'}`}
        style={className.includes('product-thumb')
          ? { display: 'grid', placeItems: 'center', boxSizing: 'border-box', padding: '4px', color: '#667085', fontSize: '10px', textAlign: 'center' }
          : undefined}
      >
        Image unavailable
      </span>
    );
  }

  return (
    <img
      src={source}
      alt={name || 'Equipment'}
      className={className}
      style={{ objectFit: 'contain' }}
      onError={() => {
        if (localImage && source !== localImage) {
          setSource(localImage);
        } else {
          setUnavailable(true);
        }
      }}
    />
  );
}
