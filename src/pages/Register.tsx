import { useState, FormEvent, ChangeEvent } from "react";
import { useNavigate, Link } from "react-router-dom";
import '../pages/giaodien/dangky.css';

const API = import.meta.env.VITE_API_URL || "http://127.0.0.1:5000";

interface RegisterResponse {
  success?: boolean;
  error?: string;
  message?: string;
  // 👇 Thêm cấu trúc user trả về để khớp với Login
  user?: {
    id: number;
    username: string;
    role: string;
    [key: string]: any;
  };
}

export default function Register() {
  const [formData, setFormData] = useState({
    username: "",
    email: "",
    password: "",
    confirmPassword: ""
  });
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const navigate = useNavigate();

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);

    // Validation
    if (!formData.username || !formData.email || !formData.password) {
        setError("Vui lòng điền đầy đủ thông tin!");
        return;
    }
    if (formData.password !== formData.confirmPassword) {
      setError("Mật khẩu xác nhận không khớp!");
      return;
    }
    if (formData.password.length < 6) {
      setError("Mật khẩu phải có ít nhất 6 ký tự!");
      return;
    }

    setIsLoading(true);

    try {
      const response = await fetch(`${API}/auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: formData.username,
          password: formData.password,
          email: formData.email,
        }),
      });

      const data: RegisterResponse = await response.json().catch(() => ({}));

      if (!response.ok) {
        setError(data.error || "Đăng ký thất bại");
        return;
      }

      // 👇 XỬ LÝ AUTO-LOGIN (GIỐNG HỆT FILE LOGIN.TSX)
      const userData = data.user;

      if (!userData || !userData.id) {
          // Trường hợp hiếm: Đăng ký được nhưng server không trả về ID
          alert("Đăng ký thành công! Vui lòng đăng nhập.");
          navigate("/login");
          return;
      }

      // 1. Lưu User có ID vào localStorage ngay lập tức
      localStorage.setItem("user", JSON.stringify(userData));
      
      alert("✅ Đăng ký thành công! Đang chuyển hướng...");
      
      // 2. Chuyển hướng thẳng vào trang Shop (bỏ qua trang Login)
      if (userData.role === 'admin') {
          navigate("/admin", { replace: true });
      } else {
          navigate("/shop", { replace: true });
      }

    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      setError("Không kết nối được server!");
      console.error(message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="register-container">
      <div className="register-wrapper">
        <div className="register-form-section">
          <div className="register-header">
            <Link to="/" className="logo">🛒 Snack World</Link>
            <h1>Đăng Ký Tài Khoản</h1>
            <p>Tham gia cùng chúng tôi và khám phá thế giới snack!</p>
          </div>

          <form onSubmit={handleSubmit} className="register-form">
            {error && <div className="error-message">⚠️ {error}</div>}

            <div className="form-group">
              <label htmlFor="username">Tên đăng nhập *</label>
              <input type="text" id="username" name="username" value={formData.username} onChange={handleChange} placeholder="Nhập tên đăng nhập" required disabled={isLoading} />
            </div>

            <div className="form-group">
              <label htmlFor="email">Email *</label>
              <input type="email" id="email" name="email" value={formData.email} onChange={handleChange} placeholder="Nhập email" required disabled={isLoading} />
            </div>

            <div className="form-group">
              <label htmlFor="password">Mật khẩu *</label>
              <input type="password" id="password" name="password" value={formData.password} onChange={handleChange} placeholder="Mật khẩu (6+ ký tự)" required disabled={isLoading} />
            </div>

            <div className="form-group">
              <label htmlFor="confirmPassword">Xác nhận mật khẩu *</label>
              <input type="password" id="confirmPassword" name="confirmPassword" value={formData.confirmPassword} onChange={handleChange} placeholder="Nhập lại mật khẩu" required disabled={isLoading} />
            </div>

            <button type="submit" className={`register-btn ${isLoading ? 'loading' : ''}`} disabled={isLoading}>
              {isLoading ? 'Đang xử lý...' : 'Đăng Ký Ngay'}
            </button>

            <div className="login-link">
              <Link to="/login" className="login-redirect-btn">Đã có tài khoản? Đăng nhập</Link>
            </div>
          </form>
        </div>

        {/* Phần Banner bên phải giữ nguyên cho đẹp */}
        <div className="register-banner">
          <div className="banner-content">
            <h2>Ưu đãi thành viên mới!</h2>
            <p>Đăng ký ngay để nhận voucher giảm giá 50% cho đơn hàng đầu tiên.</p>
          </div>
          <div className="banner-image">
            <div className="floating-snack">🎁</div>
          </div>
        </div>
      </div>
    </div>
  );
}