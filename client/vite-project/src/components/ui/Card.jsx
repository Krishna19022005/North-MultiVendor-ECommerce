function Card({ children, className = "" }) {
  return (
    <div
      className={`rounded-lg border border-[#DED7CB] bg-white p-5 ${className}`}
    >
      {children}
    </div>
  );
}

export default Card;
