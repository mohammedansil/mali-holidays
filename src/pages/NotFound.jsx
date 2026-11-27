import { Link } from 'react-router-dom';
import { useLang } from '../i18n.jsx';
import Vehicle from '../components/Vehicle.jsx';

export default function NotFound() {
  const { lang } = useLang();
  return (
    <section className="nf wrap">
      <p className="nf__code display">404</p>
      <div className="nf__bus"><Vehicle kind="van" moving /></div>
      <h1 className="display">{lang === 'ml' ? 'ഈ വഴി ഞങ്ങൾക്ക് അറിയില്ല.' : 'Wrong turn.'}</h1>
      <p>{lang === 'ml' ? 'ഈ പേജ് നിലവിലില്ല. നമുക്ക് തിരികെ പോകാം.' : 'This page doesn’t exist — let’s head back.'}</p>
      <Link className="btn btn--red" to="/" viewTransition>{lang === 'ml' ? 'ഹോമിലേക്ക്' : 'Back home'}</Link>
    </section>
  );
}
