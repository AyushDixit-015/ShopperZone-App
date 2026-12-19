import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { API_BASE } from '../utils/storeHelpers';

const NAME_REGEX = /^[A-Za-z\s'-]{2,50}$/;
const MOBILE_REGEX = /^[6-9]\d{9}$/;

function Auth({ mode = 'login' }) {
  const [isRegister, setIsRegister] = useState(mode === 'register');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [mobile, setMobile] = useState('');
  const [address, setAddress] = useState('');
  const [otp, setOtp] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [sendingOtp, setSendingOtp] = useState(false);
  const [cooldown, setCooldown] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const navigate = useNavigate();

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setTimeout(() => setCooldown((prev) => prev - 1), 1000);
    return () => clearTimeout(timer);
  }, [cooldown]);

  const validateRegisterFields = () => {
    const trimmedFirst = firstName.trim();
    const trimmedLast = lastName.trim();
    const trimmedMobile = mobile.trim();
    const trimmedEmail = email.trim();

    if (!NAME_REGEX.test(trimmedFirst) || !NAME_REGEX.test(trimmedLast)) {
      setError(
        'First name and last name must contain only letters (2–50 characters).'
      );
      return null;
    }

    if (!MOBILE_REGEX.test(trimmedMobile)) {
      setError('Please enter a valid 10-digit mobile number.');
      return null;
    }

    if (!trimmedEmail) {
      setError('Please enter your email address.');
      return null;
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return null;
    }

    return { trimmedFirst, trimmedLast, trimmedMobile, trimmedEmail };
  };

  const handleSendOtp = async () => {
    setError('');
    setMessage('');

    const valid = validateRegisterFields();
    if (!valid) return;

    try {
      setSendingOtp(true);
      const res = await fetch(`${API_BASE}/api/auth/send-otp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: valid.trimmedEmail }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || 'Failed to send OTP');
      }

      setOtpSent(true);
      setCooldown(30);
      setMessage(data.message || '6-digit OTP sent to your email.');
    } catch (err) {
      setError(err.message);
    } finally {
      setSendingOtp(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');

    if (isRegister) {
      const valid = validateRegisterFields();
      if (!valid) return;

      if (!otpSent) {
        await handleSendOtp();
        return;
      }

      if (!/^\d{6}$/.test(otp.trim())) {
        setError('Please enter the 6-digit OTP sent to your email.');
        return;
      }

      try {
        setLoading(true);
        const res = await fetch(`${API_BASE}/api/auth/new`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            first_name: valid.trimmedFirst,
            last_name: valid.trimmedLast,
            email: valid.trimmedEmail,
            password,
            mobile: valid.trimmedMobile,
            ...(address.trim() ? { address: address.trim() } : {}),
            otp: otp.trim(),
          }),
        });

        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.message || 'Registration failed');
        }

        if (data.token) {
          localStorage.setItem('token', data.token);
        }

        if (data.user) {
          localStorage.setItem('user', JSON.stringify(data.user));
          window.dispatchEvent(new Event('storage'));
          window.dispatchEvent(new Event('cartUpdated'));
        }

        setMessage(
          data.message ||
            'Email verified & account created! Redirecting to login...'
        );
        setPassword('');
        setOtp('');
        setOtpSent(false);
        setTimeout(() => {
          setIsRegister(false);
          navigate('/login');
        }, 1200);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
      return;
    }

    try {
      setLoading(true);
      const res = await fetch(`${API_BASE}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: email.trim(),
          password,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || 'Authentication failed');
      }

      if (data.token) {
        localStorage.setItem('token', data.token);
      }

      if (data.user) {
        localStorage.setItem('user', JSON.stringify(data.user));
        window.dispatchEvent(new Event('storage'));
        window.dispatchEvent(new Event('cartUpdated'));
      }

      setMessage(data.message || 'Login successful!');
      navigate('/shop');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const resetRegisterOtpState = () => {
    setOtpSent(false);
    setOtp('');
    setCooldown(0);
    setError('');
    setMessage('');
  };

  return (
    <section className="auth-section">
      <div className="auth-card">
        <h1>{isRegister ? 'Create Account' : 'Welcome Back'}</h1>
        <p className="auth-subtitle">
          {isRegister
            ? 'Verify your email with a 6-digit OTP to create your account.'
            : 'Sign in to access your ShopperZone account.'}
        </p>

        <form onSubmit={handleSubmit} className="auth-form">
          {isRegister && (
            <>
              <div className="auth-row">
                <div className="auth-field">
                  <label htmlFor="first_name">First Name</label>
                  <input
                    id="first_name"
                    type="text"
                    placeholder="First name"
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    disabled={otpSent}
                    pattern="[A-Za-z\s'\-]{2,50}"
                    title="Only letters, spaces, hyphens, or apostrophes allowed"
                    required
                  />
                </div>

                <div className="auth-field">
                  <label htmlFor="last_name">Last Name</label>
                  <input
                    id="last_name"
                    type="text"
                    placeholder="Last name"
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    disabled={otpSent}
                    pattern="[A-Za-z\s'\-]{2,50}"
                    title="Only letters, spaces, hyphens, or apostrophes allowed"
                    required
                  />
                </div>
              </div>

              <div className="auth-field">
                <label htmlFor="mobile">Mobile Number</label>
                <input
                  id="mobile"
                  type="tel"
                  placeholder="Enter 10-digit mobile number"
                  value={mobile}
                  onChange={(e) => setMobile(e.target.value)}
                  disabled={otpSent}
                  pattern="[6-9][0-9]{9}"
                  maxLength={10}
                  title="Enter a valid 10-digit Indian mobile number"
                  required
                />
              </div>

              <div className="auth-field">
                <label htmlFor="address">Address (Optional)</label>
                <input
                  id="address"
                  type="text"
                  placeholder="Enter full address"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  disabled={otpSent}
                />
              </div>
            </>
          )}

          <div className="auth-field">
            <label htmlFor="email">Email Address</label>
            <input
              id="email"
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={isRegister && otpSent}
              required
            />
          </div>

          <div className="auth-field">
            <label htmlFor="password">Password</label>
            <input
              id="password"
              type="password"
              placeholder="Enter password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              disabled={isRegister && otpSent}
              required
            />
          </div>

          {isRegister && otpSent && (
            <div className="auth-field">
              <label htmlFor="otp">Email OTP (6 digits)</label>
              <input
                id="otp"
                type="text"
                inputMode="numeric"
                maxLength={6}
                placeholder="Enter 6-digit OTP"
                value={otp}
                onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                required
              />
              <div className="auth-otp-actions">
                <button
                  type="button"
                  className="auth-link-btn"
                  disabled={cooldown > 0 || sendingOtp}
                  onClick={handleSendOtp}
                >
                  {sendingOtp
                    ? 'Sending...'
                    : cooldown > 0
                    ? `Resend OTP in ${cooldown}s`
                    : 'Resend OTP'}
                </button>
                <button
                  type="button"
                  className="auth-link-btn"
                  onClick={resetRegisterOtpState}
                >
                  Change Details
                </button>
              </div>
            </div>
          )}

          {error && <p className="auth-error">{error}</p>}
          {message && <p className="auth-success">{message}</p>}

          <button
            type="submit"
            className="auth-btn"
            disabled={loading || sendingOtp}
          >
            {loading
              ? isRegister
                ? 'Verifying & creating...'
                : 'Signing in...'
              : isRegister
              ? otpSent
                ? 'Verify & Create Account'
                : sendingOtp
                ? 'Sending OTP...'
                : 'Send OTP'
              : 'Login'}
          </button>
        </form>

        <p className="auth-switch">
          {isRegister ? 'Already have an account?' : "Don't have an account?"}{' '}
          <button
            type="button"
            className="auth-link-btn"
            onClick={() => {
              setIsRegister((prev) => !prev);
              resetRegisterOtpState();
            }}
          >
            {isRegister ? 'Login' : 'Register'}
          </button>
        </p>
      </div>
    </section>
  );
}

export default Auth;
