import React from "react";
import { Leaf } from "lucide-react";

const LoginHero: React.FC = () => {
    return (
        <section className="hidden lg:flex lg:w-1/2 relative overflow-hidden">

            <img
                src="https://images.unsplash.com/photo-1501004318641-b39e6451bec6?q=80&w=1470&auto=format&fit=crop"
                alt="Plantas"
                className="absolute inset-0 w-full h-full object-cover"
            />

            <div className="absolute inset-0 bg-black/60" />

            <div className="relative z-10 flex flex-col justify-between px-12 py-10 text-white w-full">

                <div className="flex items-center gap-2 text-sm font-semibold">
                    <div className="bg-green-500 p-2 rounded-md">
                        <Leaf size={18} />
                    </div>
                    ERP Plantas
                </div>

                <div>
                    <h1 className="text-4xl font-bold leading-tight">
                        Gestione su naturaleza
                        <br />
                        con precisión.
                    </h1>

                    <p className="mt-4 text-sm text-gray-200 max-w-md">
                        Administre inventario, ventas y usuarios desde un solo sistema
                        diseñado para tiendas de plantas.
                    </p>
                </div>

                <div className="text-xs text-gray-300">
                    © Sistema Certificado • Versión 1.0.0
                </div>

            </div>
        </section>
    );
};

export default LoginHero;