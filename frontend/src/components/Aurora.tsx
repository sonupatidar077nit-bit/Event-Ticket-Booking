export function Aurora() {
  return (
    <div className="aurora" aria-hidden="true">
      <div className="blob -left-24 -top-24 h-[28rem] w-[28rem] bg-violet-600" />
      <div className="blob -right-32 top-1/4 h-[32rem] w-[32rem] bg-fuchsia-600" style={{ animationDelay: '-3s' }} />
      <div className="blob bottom-[-10rem] left-1/3 h-[26rem] w-[26rem] bg-orange-500/70" style={{ animationDelay: '-6s' }} />
    </div>
  );
}
