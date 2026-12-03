import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { ReferenceTemplate } from './ReferenceTemplate.jsx';
import { presentationTemplates } from './templates.js';

const extraRegistration = [
  ['apellidos', 'Apellidos', 'text', true],
  ['identificacion', 'Número de identificación', 'text', true],
  ['pais', 'País · código numérico', 'number', true],
  ['ciudad', 'Ciudad', 'text', true],
  ['direccionResidencia', 'Dirección de residencia · opcional', 'text', false],
  ['telefono', 'Teléfono', 'tel', true],
];

function ExtraRegistrationFields({ values, onChange }) {
  return <>{extraRegistration.map(([name, label, type, required]) => <label className="react-register-field" key={name}>
    {label}<input name={name} type={type} value={values[name] ?? ''}
      onChange={onChange} required={required} />
  </label>)}</>;
}

export function PublicLandingTemplate({ route, user, onLogin, onRegister, onRecover, message, error }) {
  const rootRef = useRef(null);
  const [extraRoot, setExtraRoot] = useState(null);
  const [extraValues, setExtraValues] = useState({});
  const loginMessage = message || error;
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const home = root.querySelector('#home');
    const active = ['login', 'registro', 'recuperar'].includes(route) ? route : '';
    if (home) home.style.display = active ? 'none' : '';
    ['login', 'recuperar', 'registro'].forEach((id) => {
      root.querySelector(`#${id}`)?.classList.toggle('on', id === active);
    });
    if (active) window.scrollTo({ top: 0, behavior: 'smooth' });
    if (user && home) home.style.display = '';
  }, [route, user]);

  useEffect(() => {
    const root = rootRef.current;
    if (!root || !loginMessage) return;
    const target = route === 'login' ? root.querySelector('#lok') : route === 'registro' ? root.querySelector('#gok') : root.querySelector('#rok');
    if (target) { target.textContent = loginMessage; target.classList.add('on'); }
  }, [loginMessage, route]);

  const click = async (event) => {
    const button = event.target.closest('button');
    const anchor = event.target.closest('a[href^="#"]');
    if (anchor) {
      const target = anchor.getAttribute('href').slice(1);
      if (['login', 'registro', 'recuperar'].includes(target)) {
        event.preventDefault();
        window.location.hash = target;
      }
    }
    if (!button) return;
    if (button.id === 'lb') {
      const correo = rootRef.current.querySelector('#le')?.value.trim();
      const contrasenia = rootRef.current.querySelector('#lp')?.value;
      if (!correo || !contrasenia) return showMessage('lok', 'Completa el correo y la contraseña.');
      await onLogin({ correo, contrasenia });
    }
    if (button.id === 'rb') {
      const correo = rootRef.current.querySelector('#re')?.value.trim();
      if (!correo) return showMessage('rok', 'Escribe el correo registrado en tu cuenta.');
      await onRecover({ correo });
    }
    if (button.id === 'rg') {
      const form = {
        nombre: rootRef.current.querySelector('#rn')?.value.trim(),
        correo: rootRef.current.querySelector('#rc')?.value.trim(),
        contrasenia: rootRef.current.querySelector('#rpw')?.value,
        ...extraValues,
      };
      const requiredValues = ['nombre', 'apellidos', 'identificacion', 'correo', 'contrasenia', 'pais', 'ciudad', 'telefono'];
      if (requiredValues.some((name) => !String(form[name] ?? '').trim())) return showMessage('gok', 'Completa todos los campos obligatorios.');
      await onRegister({ ...form, pais: Number(form.pais) });
    }
    if (button.dataset.pk) {
      rootRef.current.querySelectorAll('#o-pk [data-v]').forEach((option) => option.classList.toggle('on', option.dataset.v === button.dataset.pk));
      rootRef.current.querySelector('#o-pk')?.scrollIntoView({ block: 'center', behavior: 'smooth' });
    }
    const optionGroup = button.closest('[id^="o-"]');
    if (button.dataset.v && optionGroup) {
      optionGroup.querySelectorAll('[data-v]').forEach((option) => option.classList.toggle('on', option === button));
      const sum = rootRef.current.querySelector('#sum');
      if (sum) {
        const selected = ['o-pk', 'o-pl', 'o-pa'].map((id) => rootRef.current.querySelector(`#${id} .on`)?.dataset.v).filter(Boolean);
        sum.textContent = selected.length ? `Tu selección: ${selected.join(' · ')}${selected.length < 3 ? ' (continúa con los pasos restantes)' : ''}` : 'Aún no has hecho ninguna selección.';
      }
    }
  };

  function showMessage(id, text) {
    const target = rootRef.current?.querySelector(`#${id}`);
    if (target) { target.textContent = text; target.classList.add('on'); }
  }

  const markupSource = presentationTemplates.landing
    .replace('Menos de 100 dominios administrados.', 'Hasta 100 dominios administrados.')
    .replace('Más de 100 dominios administrados.', 'Desde 101 dominios administrados.')
    .replace('El sistema calcula automáticamente la comisión aplicando el porcentaje de tu categoría sobre los montos cobrados. La liquidación es mensual, según los dominios activos que administras. Desde tu cuenta podrás consultar tus dominios, tu categoría y tu comisión.', 'La categoría depende de la cantidad de dominios gestionada. En esta versión se consultan dominios, categoría, porcentaje y cheques persistidos; no se calculan liquidaciones nuevas.');
  useEffect(() => {
    const root = rootRef.current;
    if (!root || root.querySelector('#react-register-fields')) return;
    const nameField = root.querySelector('#rn')?.closest('label');
    const createButton = root.querySelector('#rg');
    if (!nameField || !createButton) return;
    const host = root.ownerDocument.createElement('div');
    host.id = 'react-register-fields';
    nameField.after(host);
    setExtraRoot(host);
  }, []);

  return <><ReferenceTemplate className="public-shell" source={markupSource} rootRef={rootRef} onClick={click} />
    {extraRoot && createPortal(<ExtraRegistrationFields values={extraValues}
      onChange={(event) => setExtraValues((current) => ({ ...current, [event.target.name]: event.target.value }))} />, extraRoot)}
  </>;
}
