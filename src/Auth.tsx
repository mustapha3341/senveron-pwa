import { Link } from '@tanstack/react-router';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
<<<<<<< HEAD
import { login, signup as createAccount, requestPasswordRecovery, updateUser, type User } from '@netlify/identity';
=======
import { useNavigate } from '@tanstack/react-router';
import { login, signup as register_ } from '@netlify/identity';
>>>>>>> 665de2f (add router,forms and netlify)
import './auth.css';

export function Welcome() {
  return (
    <div className="welcome2">
      <h1>Know<br />Where Your Power Goes</h1>
      <p>Track your electricity consumption and discover simple ways to save energy.</p>
      <Link className="cta" to="/signup">Get Started</Link>
    </div>
  );
}

const fields = {
  first: ['First Name', 'text', 'John'], last: ['Last Name', 'text', 'Doe'], phone: ['Phone Number', 'tel', '0812 345 6789'],
  email: ['Email', 'email', 'myemail@gmail.com'], password: ['Password', 'password', '123456'],
};

type AuthValues = Partial<Record<keyof typeof fields, string>> & { agree?: boolean };

export function Auth({ signup, recovery, reset, onLogin }: {
  signup?: boolean;
  recovery?: boolean;
  reset?: boolean;
  onLogin: (user: User) => void;
}) {
  const [show, setShow] = useState(false);
<<<<<<< HEAD
  const { register, handleSubmit, formState: { isSubmitting } } = useForm<AuthValues>();
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');
  const keys = (signup ? Object.keys(fields) : reset ? ['password'] : recovery ? ['email'] : ['email', 'password']) as (keyof typeof fields)[];
  const submit = async (values: AuthValues) => {
    const email = (values.email ?? '').trim();
    const password = values.password ?? '';
    setError('');
    setNotice('');

    try {
      if (recovery) {
        await requestPasswordRecovery(email);
        setNotice('If an account exists, check your email for a reset link.');
      } else if (reset) {
        onLogin(await updateUser({ password }));
      } else if (signup) {
        const user = await createAccount(email, password, {
          full_name: [values.first, values.last].join(' ').trim(),
          phone: (values.phone ?? '').trim(),
        });
        if (user.confirmedAt) onLogin(user);
        else setNotice('Check your email and open the confirmation link to go to your dashboard.');
      } else {
        onLogin(await login(email, password));
      }
    } catch {
      setError(signup ? 'Could not create an account. Check your details or try logging in.'
        : recovery ? 'Could not request a reset link. Try again later.'
        : reset ? 'Could not update the password. Try again or request a new reset link.'
        : 'Could not log in. Check your credentials and confirm your email.');
    }
  };
  return (
    <form className="auth" onSubmit={handleSubmit(submit)}>
=======
  const keys = (signup ? Object.keys(fields) : ['email', 'password']) as (keyof typeof fields)[];
  const navigate = useNavigate();
  const [message, setMessage] = useState('');
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<Record<string, string>>();
  const submit = handleSubmit(async v => {
    setMessage('');
    try {
      const user = signup
        ? await register_(v.email, v.password, { full_name: `${v.first} ${v.last}`, phone: v.phone })
        : await login(v.email, v.password);
      if (!user.emailVerified) return setMessage('Check your email to confirm your account.');
      navigate({ to: '/home' });
    } catch (e) { setMessage(e instanceof Error ? e.message : 'Something went wrong'); }
  });
  return (
    <form className="auth" onSubmit={submit} noValidate>
>>>>>>> 665de2f (add router,forms and netlify)
      <span className="brand"><img src="/figma/logo.png" alt="Senveron" /></span>
      <h1>{signup ? 'Create Your Account' : reset ? 'Choose a new password' : recovery ? 'Reset your password' : 'Welcome Back'}</h1>
      {keys.map(k => {
        const [label, type, hint] = fields[k];
        return (
          <label key={k}>{label}
            <span className="field">
<<<<<<< HEAD
              <input required {...register(k)} maxLength={k === 'password' ? 72 : 254} minLength={k === 'password' && (signup || reset) ? 8 : undefined} autoComplete={k === 'password' ? (signup || reset ? 'new-password' : 'current-password') : undefined} type={k === 'password' && show ? 'text' : type} placeholder={hint} />
=======
              <input type={k === 'password' && show ? 'text' : type} placeholder={hint} aria-invalid={!!errors[k]}
                {...register(k, { required: `${label} is required`,
                  ...(k === 'email' && { pattern: { value: /^\S+@\S+\.\S+$/, message: 'Enter a valid email' } }),
                  ...(k === 'password' && signup && { minLength: { value: 8, message: 'Use at least 8 characters' } }) })} />
>>>>>>> 665de2f (add router,forms and netlify)
              {k === 'password' && <button type="button" aria-label="Show password" aria-pressed={show} onClick={() => setShow(!show)}><img src="/figma/eye.svg" alt="" /></button>}
            </span>
            {errors[k] && <small role="alert">{errors[k]?.message}</small>}
          </label>
        );
      })}
      {signup
<<<<<<< HEAD
        ? <label className="agree"><input type="checkbox" required {...register('agree')} />I agree to the Terms & Conditions</label>
        : !recovery && !reset && <Link className="forgot" to="/recover">Forgotten Password?</Link>}
      {error && <p role="alert">{error}</p>}
      {notice && <p role="status">{notice}</p>}
      <footer>
        <button className="cta" disabled={isSubmitting}>{signup ? 'Sign Up' : reset ? 'Update password' : recovery ? 'Send reset link' : 'Log In'}</button>
        {recovery ? <p><Link to="/login">Back to login</Link></p> : !reset && <p>{signup ? 'Already have an account? ' : 'Don’t have an account? '}<Link to={signup ? '/login' : '/signup'}>{signup ? 'Log In' : 'Sign Up'}</Link></p>}
=======
        ? <label className="agree"><input type="checkbox" {...register('agree', { required: true })} />I agree to the Terms & Conditions</label>
        : <span className="forgot">Forgotten Password?</span>}
      {errors.agree && <small role="alert">Please accept the terms</small>}
      {message && <p role="alert">{message}</p>}
      <footer>
        <button className="cta" disabled={isSubmitting}>{signup ? 'Sign Up' : 'Log In'}</button>
        <p>{signup ? 'Already have an account? ' : 'Don’t have an account? '}<Link to={signup ? '/login' : '/signup'}>{signup ? 'Log In' : 'Sign Up'}</Link></p>
>>>>>>> 665de2f (add router,forms and netlify)
      </footer>
    </form>
  );
}
