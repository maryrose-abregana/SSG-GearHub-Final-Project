using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using ssg_gearhub_api.Data;
using ssg_gearhub_api.DTOs.Users;
using ssg_gearhub_api.Models;
using Microsoft.IdentityModel.Tokens;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;

namespace ssg_gearhub_api.Services.Users
{
    public class UserService
    {
        private readonly ApplicationDbContext _context;
        private readonly IPasswordHasher<User> _passwordHasher;
        private readonly IConfiguration _configuration;

        public UserService(
            ApplicationDbContext context,
            IPasswordHasher<User> passwordHasher,
            IConfiguration configuration)
        {
            _context = context;
            _passwordHasher = passwordHasher;
            _configuration = configuration;
        }

        public async Task<UserResponseDto> RegisterStudentAsync(
            CreateUserDto dto)
        {
            string email = dto.Email.Trim();
            string studentId = dto.StudentId.Trim();

            bool emailExists = await _context.Users
                .AnyAsync(u => u.Email == email);

            if (emailExists)
            {
                throw new InvalidOperationException(
                    "Email is already registered.");
            }

            bool studentIdExists = await _context.Users
                .AnyAsync(u => u.StudentId == studentId);

            if (studentIdExists)
            {
                throw new InvalidOperationException(
                    "Student ID is already registered.");
            }

            var user = new User
            {
                UserId = Guid.NewGuid(),
                Role = "Student",
                StudentId = studentId,
                FullName = dto.FullName.Trim(),
                CourseSection = dto.CourseSection?.Trim(),
                Email = email,
                AccountStatus = "Active",
                CreatedAt = DateTime.UtcNow,
                UpdatedAt = DateTime.UtcNow
            };

            user.PasswordHash = _passwordHasher.HashPassword(
                user,
                dto.Password
            );

            _context.Users.Add(user);

            await _context.SaveChangesAsync();

            return new UserResponseDto
            {
                UserId = user.UserId,
                Role = user.Role,
                StudentId = user.StudentId,
                FullName = user.FullName,
                CourseSection = user.CourseSection,
                Email = user.Email,
                AccountStatus = user.AccountStatus,
                CreatedAt = user.CreatedAt
            };
        }

        public async Task<UserLoginResponseDto> LoginAsync(
            UserLoginDto dto)
        {
            // 1. Find the user by email
            string email = dto.Email.Trim();

            var user = await _context.Users
                .FirstOrDefaultAsync(u => u.Email == email);

            // 2. Check if the user exists
            if (user == null)
            {
                throw new UnauthorizedAccessException(
                    "Invalid email or password.");
            }

            // 3. Verify the submitted password
            var passwordResult = _passwordHasher.VerifyHashedPassword(
                user,
                user.PasswordHash,
                dto.Password
            );

            if (passwordResult == PasswordVerificationResult.Failed)
            {
                throw new UnauthorizedAccessException(
                    "Invalid email or password.");
            }

            // 4. Check account status
            if (user.AccountStatus != "Active")
            {
                throw new UnauthorizedAccessException(
                    "Your account is not active.");
            }

            // 5. Read JWT configuration
            var jwtSettings = _configuration.GetSection("Jwt");

            var secretKey = jwtSettings["SecretKey"]
                ?? throw new InvalidOperationException(
                    "JWT Secret Key is missing.");
        

            var issuer = jwtSettings["Issuer"];
            var audience = jwtSettings["Audience"];

            if (string.IsNullOrWhiteSpace(issuer) ||
                string.IsNullOrWhiteSpace(audience))
            {
                throw new InvalidOperationException(
                    "JWT issuer or audience is missing.");
            }

            var expiryMinutes = int.Parse(
                jwtSettings["ExpiryMinutes"] ?? "60"
            );

            // 6. Create the signing key
            var key = new SymmetricSecurityKey(
                Encoding.UTF8.GetBytes(secretKey)
            );

            var credentials = new SigningCredentials(
                key,
                SecurityAlgorithms.HmacSha256
            );

            // 7. Create token claims
            var claims = new[]
            {
                new Claim(ClaimTypes.NameIdentifier, user.UserId.ToString()),
                new Claim(ClaimTypes.Name, user.FullName),
                new Claim(ClaimTypes.Email, user.Email),
                new Claim(ClaimTypes.Role, user.Role)
            };

            // 8. Generate the JWT
            var expiresAt = DateTime.UtcNow.AddMinutes(expiryMinutes);

            var token = new JwtSecurityToken(
                issuer: issuer,
                audience: audience,
                claims: claims,
                expires: expiresAt,
                signingCredentials: credentials
            );

            string tokenString = new JwtSecurityTokenHandler()
                .WriteToken(token);

            // 9. Return login response
            return new UserLoginResponseDto
            {
                Token = tokenString,
                TokenType = "Bearer",
                ExpiresAt = expiresAt,
                User = new UserResponseDto
                {
                    UserId = user.UserId,
                    Role = user.Role,
                    StudentId = user.StudentId,
                    FullName = user.FullName,
                    CourseSection = user.CourseSection,
                    Email = user.Email,
                    AccountStatus = user.AccountStatus,
                    CreatedAt = user.CreatedAt
                }
            };
        }

        public async Task<UserResponseDto> RegisterStaffAsync(CreateStaffDto dto)
        {
            var email = dto.Email.Trim();

            var existingUser = await _context.Users
                .FirstOrDefaultAsync(u => u.Email == email);

            if (existingUser != null)
            {
                throw new InvalidOperationException("Email is already registered.");
            }

            var staff = new User
            {
                UserId = Guid.NewGuid(),
                Role = "SSGStaff",
                StudentId = null,
                FullName = dto.FullName.Trim(),
                CourseSection = null,
                Email = email,
                AccountStatus = "Active",
                CreatedAt = DateTime.UtcNow,
                UpdatedAt = DateTime.UtcNow
            };

            staff.PasswordHash = _passwordHasher.HashPassword(staff, dto.Password);

            _context.Users.Add(staff);
            await _context.SaveChangesAsync();

            return new UserResponseDto
            {
                UserId = staff.UserId,
                Role = staff.Role,
                StudentId = staff.StudentId,
                FullName = staff.FullName,
                CourseSection = staff.CourseSection,
                Email = staff.Email,
                AccountStatus = staff.AccountStatus,
                CreatedAt = staff.CreatedAt
            };
        }
    }
}
