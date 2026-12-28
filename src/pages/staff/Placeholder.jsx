import Icon from '../../components/icons.jsx';

// Scaffold for a console section planned for a later wave. Intentional, not broken.
export default function Placeholder({ title, icon = 'home', blurb }) {
  const I = Icon[icon] || Icon.home;
  return (
    <div className="panel">
      <div className="panel-b empty" style={{ padding: '56px 24px' }}>
        <div className="e-ic"><I /></div>
        <h3 style={{ fontSize: 19 }}>{title}</h3>
        <p style={{ maxWidth: '46ch' }}>{blurb}</p>
        <span className="wave2" style={{ marginTop: 10 }}><Icon.trend size={13} /> Planned — next build wave</span>
      </div>
    </div>
  );
}

