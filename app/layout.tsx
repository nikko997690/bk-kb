import "../styles/globals.css";
import ThemeToggle from "@/components/ThemeToggle";

export const metadata = {
  title: "Space X. KB Private Bank",
  description: "Demo banking MVP",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <script dangerouslySetInnerHTML={{ __html: `(function(){
            try {
              var theme = localStorage.getItem('theme');
              if(theme==='dark') document.documentElement.classList.add('dark');
            } catch(e){}
          })()` }} />
      </head>
      <body className="bg-white dark:bg-gray-900 text-black dark:text-white">
        {/* theme toggle globally */}
        <div className="fixed top-2 right-2 z-50">
          {/* @ts-expect-error client component */}
          <ThemeToggle />
        </div>
        {children}
      </body>
    </html>
  );
}