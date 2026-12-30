// Full-screen preloader. Same markup and styles as the one in index.html, so
// the picture does not change when the app takes over from the page.
export default function Splash() {
  const b = import.meta.env.BASE_URL;
  return (
    <div className="sp" role="status" aria-label="Loading Shinjiru"><i className="sp-o a" /><i className="sp-o b" />
      <div className="sp-c"><span className="sp-r"><i /><i /><i /></span><img src={b + 'glass/logo.png'} alt="Shinjiru" width="150" height="46" /></div>
      <div className="sp-t"><b /></div><p>Building Trust Online</p></div>);
}
