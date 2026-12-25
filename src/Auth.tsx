import { FormEvent, useState } from 'react';
import './auth.css';

export function Welcome() {
  return (
    <div className="welcome2">
      <h1>Know<br />Where Your Power Goes</h1>
      <p>Track your electricity consumption and discover simple ways to save energy.</p>
      <a className="cta" href="#signup">Get Started</a>
    </div>
  );
}

const fields = {
  first: ['First Name', 'text', 'John'], last: ['Last Name', 'text', 'Doe'], phone: ['Phone Number', 'tel', '0812 345 6789'],
  email: ['Email', 'email', 'myemail@gmail.com'], password: ['Password', 'password', '123456'],
};

export function Auth({ signup }: { signup?: boolean }) {
  const [show, setShow] = useState(false);
  const keys = (signup ? Object.keys(fields) : ['email', 'password']) as (keyof typeof fields)[];
  const submit = (e: FormEvent) => { e.preventDefault(); location.hash = 'home'; };
  return (
    <form className="auth" onSubmit={submit}>
      <span className="brand"><img src="/figma/logo.png" alt="Senveron" /></span>
      <h1>{signup ? 'Create Your Account' : 'Welcome Back'}</h1>
      {keys.map(k => {
        const [label, type, hint] = fields[k];
        return (
          <label key={k}>{label}
            <span className="field">
              <input required type={k === 'password' && show ? 'text' : type} placeholder={hint} />
              {k === 'password' && <button type="button" aria-label="Show password" aria-pressed={show} onClick={() => setShow(!show)}><img src="/figma/eye.svg" alt="" /></button>}
            </span>
          </label>
        );
      })}
      {signup
        ? <label className="agree"><input type="checkbox" required />I agree to the Terms & Conditions</label>
        : <span className="forgot">Forgotten Password?</span>}
      <footer>
        <button className="cta">{signup ? 'Sign Up' : 'Log In'}</button>
        <p>{signup ? 'Already have an account? ' : 'Don’t have an account? '}<a href={signup ? '#login' : '#signup'}>{signup ? 'Log In' : 'Sign Up'}</a></p>
      </footer>
    </form>
  );
}
