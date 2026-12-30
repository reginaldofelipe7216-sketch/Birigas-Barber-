import "./globals.css";
export const metadata={title:"Birigas Barber — Agendamento",description:"Agende seu horário na Birigas Barber, Raul Soares/MG."};
export const viewport={themeColor:"#090B10",width:"device-width",initialScale:1};
export default function RootLayout({children}){return(
<html lang="pt-BR"><head>
<link rel="preconnect" href="https://fonts.googleapis.com"/>
<link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous"/>
<link href="https://fonts.googleapis.com/css2?family=Manrope:wght@500;600;700;800;900&display=swap" rel="stylesheet"/>
</head><body>{children}</body></html>);}
