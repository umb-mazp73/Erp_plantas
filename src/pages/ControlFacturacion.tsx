import { useEffect, useState, useMemo } from "react";
import { InventarioService } from "../services/inventarioService";
import type { Planta } from "../types/inventario.types";

interface ItemCarrito extends Planta {
    cantidad: number;
}

const ITEMS_POR_PAGINA = 8;

export default function ControlFacturacion() {
    const [disponibles, setDisponibles] = useState<Planta[]>([]);
    const [clienteNombre, setClienteNombre] = useState("");
    const [clienteId, setClienteId] = useState("");
    const [carrito, setCarrito] = useState<ItemCarrito[]>([]);
    const [pago, setPago] = useState<number>(0);
    const [busqueda, setBusqueda] = useState("");
    const [paginaActual, setPaginaActual] = useState(1);

    useEffect(() => {
        const cargar = async () => {
            const data = await InventarioService.getInventario();
            const filtradas = data.filter((p) => p.status !== "AGOTADO");
            setDisponibles(filtradas);
        };
        cargar();
    }, []);

    const productosFiltrados = useMemo(() => {
        return disponibles.filter((p) =>
            p.comun.toLowerCase().includes(busqueda.toLowerCase())
        );
    }, [disponibles, busqueda]);

    const totalPaginas = Math.ceil(
        productosFiltrados.length / ITEMS_POR_PAGINA
    );

    const productosPaginados = productosFiltrados.slice(
        (paginaActual - 1) * ITEMS_POR_PAGINA,
        paginaActual * ITEMS_POR_PAGINA
    );

    const agregar = (planta: Planta) => {
        const existe = carrito.find((p) => p.id === planta.id);

        if (existe) {
            if (existe.cantidad < planta.stock) {
                setCarrito(
                    carrito.map((p) =>
                        p.id === planta.id
                            ? { ...p, cantidad: p.cantidad + 1 }
                            : p
                    )
                );
            }
        } else {
            setCarrito([...carrito, { ...planta, cantidad: 1 }]);
        }
    };

    const disminuir = (id: string) => {
        setCarrito(
            carrito
                .map((p) =>
                    p.id === id
                        ? { ...p, cantidad: p.cantidad - 1 }
                        : p
                )
                .filter((p) => p.cantidad > 0)
        );
    };

    const subtotal = carrito.reduce(
        (acc, p) => acc + p.price * p.cantidad,
        0
    );

    const iva = subtotal * 0.19;
    const total = subtotal + iva;
    const cambio = pago > total ? pago - total : 0;

    const finalizar = () => {
        if (!clienteNombre || !clienteId) {
            alert("Ingrese los datos del cliente");
            return;
        }

        if (pago < total) {
            alert("Pago insuficiente");
            return;
        }

        alert(`Venta exitosa ✅ Cambio: $${cambio.toFixed(2)}`);

        setCarrito([]);
        setPago(0);
        setClienteId("");
        setClienteNombre("");
    };

    return (
        <div className="h-screen flex text-sm overflow-hidden">

            <div className="flex-1 p-6 overflow-y-auto">

                <div className="mb-4">
                    <p className="text-xs text-gray-400">
                        ERP / <span className="text-gray-600">Control de facturación</span>
                    </p>
                    <h1 className="text-xl font-semibold mt-1">
                        Control de facturación
                    </h1>
                </div>

                <div className="mb-4">
                    <input
                        type="text"
                        placeholder="Buscar producto..."
                        value={busqueda}
                        onChange={(e) => {
                            setBusqueda(e.target.value);
                            setPaginaActual(1);
                        }}
                        className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-green-400 outline-none"
                    />
                </div>

                <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4">
                    {productosPaginados.map((planta) => (
                        <div
                            key={planta.id}
                            className="rounded-xl p-3 border border-gray-200 shadow-sm flex flex-col"
                        >
                            <div className="text-xs mb-1">
                                Stock:{" "}
                                <span
                                    className={
                                        planta.stock > 0
                                            ? "text-green-600"
                                            : "text-red-500"
                                    }
                                >
                                    {planta.stock}
                                </span>
                            </div>

                            <div className="h-20 bg-gray-100/60 rounded-lg flex items-center justify-center text-[10px] text-gray-400 mb-2">
                                Imagen
                            </div>

                            <h3 className="text-xs font-semibold text-gray-800">
                                {planta.comun}
                            </h3>

                            <p className="text-green-600 font-bold text-sm mt-1">
                                ${planta.price.toLocaleString()}
                            </p>

                            <button
                                disabled={planta.stock === 0}
                                onClick={() => agregar(planta)}
                                className="mt-auto bg-green-600 hover:bg-green-700 disabled:bg-gray-300 text-white py-1.5 rounded-lg text-xs transition"
                            >
                                Agregar
                            </button>
                        </div>
                    ))}
                </div>

                <div className="flex justify-center gap-2 mt-5">
                    {Array.from({ length: totalPaginas }, (_, i) => (
                        <button
                            key={i}
                            onClick={() => setPaginaActual(i + 1)}
                            className={`px-2 py-1 rounded text-xs ${paginaActual === i + 1
                                ? "bg-green-600 text-white"
                                : "border border-gray-300 hover:bg-gray-100"
                                }`}
                        >
                            {i + 1}
                        </button>
                    ))}
                </div>
            </div>

            <div className="w-full md:w-[320px] border-l border-gray-200 flex flex-col h-full">


                <div className="p-4 border-b border-gray-200">
                    <h2 className="text-base font-semibold">
                        Carrito
                    </h2>
                </div>

                <div className="p-4 space-y-1 border-b border-gray-200">
                    <input
                        type="text"
                        placeholder="Nombre Cliente"
                        value={clienteNombre}
                        onChange={(e) => setClienteNombre(e.target.value)}
                        className="border border-gray-300 rounded-lg p-2 text-xs w-full focus:ring-2 focus:ring-green-400 outline-none"
                    />

                    <input
                        type="text"
                        placeholder="ID Cliente"
                        value={clienteId}
                        onChange={(e) => setClienteId(e.target.value)}
                        className="border border-gray-300 rounded-lg p-2 text-xs w-full focus:ring-2 focus:ring-green-400 outline-none"
                    />
                </div>

                <div className="flex-1 overflow-y-auto p-4 space-y-2">
                    {carrito.map((item) => (
                        <div
                            key={item.id}
                            className="rounded-lg p-2 border border-gray-200 flex justify-between items-center"
                        >
                            <div>
                                <p className="text-xs font-medium">
                                    {item.comun}
                                </p>
                                <p className="text-[10px] text-gray-500">
                                    ${item.price.toLocaleString()}
                                </p>
                            </div>

                            <div className="flex items-center gap-2">
                                <button
                                    onClick={() => disminuir(item.id)}
                                    className="w-6 h-6 border border-gray-300 rounded"
                                >
                                    -
                                </button>
                                <span className="text-xs">{item.cantidad}</span>
                            </div>
                        </div>
                    ))}
                </div>

                <div className="border-t border-gray-200 p-4">

                    <div className="flex justify-between text-xs mb-1">
                        <span>Subtotal</span>
                        <span>${subtotal.toLocaleString()}</span>
                    </div>

                    <div className="flex justify-between text-xs text-gray-500 mb-1">
                        <span>IVA (19%)</span>
                        <span>${iva.toLocaleString()}</span>
                    </div>

                    <div className="flex justify-between font-semibold text-sm mb-1">
                        <span>Total</span>
                        <span className="text-green-600">
                            ${total.toLocaleString()}
                        </span>
                    </div>

                    <input
                        type="number"
                        placeholder="Pagó con..."
                        value={pago || ""}
                        onChange={(e) => setPago(Number(e.target.value))}
                        className="border border-gray-300 rounded-lg p-2 text-xs w-full focus:ring-2 focus:ring-green-400 outline-none"
                    />

                    <div className="flex justify-between mt-2 text-xs">
                        <span>Cambio</span>
                        <span className="text-green-600 font-semibold">
                            ${cambio.toLocaleString()}
                        </span>
                    </div>

                    <button
                        onClick={finalizar}
                        className="mt-3 bg-green-600 hover:bg-green-700 text-white py-2 rounded-xl w-full text-sm font-semibold transition"
                    >
                        Finalizar Venta
                    </button>
                </div>
            </div>
        </div>
    );

}
