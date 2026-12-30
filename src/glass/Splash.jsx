// Full-screen preloader: the logo fills with light while a fine line and a
// counter run beneath it. Same markup and styles as the one in index.html, so
// nothing changes when the app takes over from the page.
export default function Splash() {
  const logo = import.meta.env.BASE_URL + 'glass/logo.png';
  return (
    <div className="sp" role="status" aria-label="Loading Shinjiru">
      <div className="sp-l"><img src={logo} alt="" width="172" height="53" /><img className="f" src={logo} alt="Shinjiru" width="172" height="53" /></div>
      <div className="sp-t"><b /></div><span className="sp-n" aria-hidden="true" />
    </div>);
}
