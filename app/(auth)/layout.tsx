import React from "react";
import Image from "next/image";

const Layout = ({ children }: { children: React.ReactNode }) => {
  return (
    <div className="flex min-h-screen">
      <section className="auth-illustration-panel">
        <div className="auth-illustration-grid" />
        <div className="absolute -left-28 top-16 size-72 rounded-full bg-white/10 blur-3xl" />
        <div className="absolute -bottom-24 right-10 size-80 rounded-full bg-blue/20 blur-3xl" />
        <div className="flex max-h-[800px] max-w-[430px] flex-col justify-center space-y-12">
          <Image
            src="/assets/icons/logo-full.svg"
            alt="logo"
            width={224}
            height={82}
            className="relative z-10 h-auto drop-shadow-[0_14px_26px_rgba(51,63,78,0.18)]"
          />
          <div className="relative z-10 space-y-5 text-white">
            <h1 className="h1">Manage your files the best way</h1>
            <p className="body-1 text-white/80">
              This is a place where you can store all your documents.
            </p>
          </div>
          <Image
            src="/assets/images/files.png"
            alt="Files"
            width={342}
            height={342}
            className="relative z-10 drop-shadow-[0_24px_45px_rgba(51,63,78,0.22)] transition-all duration-300 hover:rotate-2 hover:scale-105"
          />
        </div>
      </section>

      <section className="auth-form-panel">
        <div className="mb-16 lg:hidden">
          <Image
            src="/assets/icons/logo-full-brand.svg"
            alt="logo"
            width={224}
            height={82}
            className="h-auto w-[200px] lg:w-[250px]"
          />
        </div>

        {children}
      </section>
    </div>
  );
};

export default Layout;
