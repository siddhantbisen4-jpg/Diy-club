export function ThemeBackdrop() {
  return (
    <div id="diyThemeBackdrop" aria-hidden="true">
      <div className="tb tb-dark">
        <div className="tb-pic" />
        <div className="grid" />
        <div className="e top" />
        <div className="e bottom" />
        <div className="e left" />
        <div className="e right" />
        <i className="c tl" />
        <i className="c tr" />
        <i className="c bl" />
        <i className="c br" />
      </div>
      <div className="tb tb-light">
        <div className="tb-pic" />
        <div className="grain" />
        <div className="e top" />
        <div className="e bottom" />
        <div className="e left" />
        <div className="e right" />
      </div>
    </div>
  );
}
