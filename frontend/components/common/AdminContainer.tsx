type Props = {
  children: React.ReactNode;
  className?: string;
};

export default function AdminContainer({ children, className }: Props) {
  return (
    <div className={`mx-auto w-full max-w-[1440px] px-4 py-6 sm:px-6 sm:py-8 xl:px-10 ${className || ""}`}>
      {children}
    </div>
  );
}
