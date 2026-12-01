function PanelContent({ variant, children }) {
  return (
    <>
      <div className="panel-title">
        {
          {
            left: "contents & calendar",
            main: "the notebook",
            right: "random things",
          }[variant]
        }
      </div>
      <div className={`panel-content panel-content--${variant}`}>
        {children}
      </div>
    </>
  );
}

export default function Panel({ landmark = "section", variant, children }) {
  const className = `panel panel--${variant}`;
  const content = <PanelContent variant={variant}>{children}</PanelContent>;

  if (landmark === "main") {
    return <main className={className}>{content}</main>;
  }

  if (landmark === "aside") {
    return <aside className={className}>{content}</aside>;
  }

  return <section className={className}>{content}</section>;
}
