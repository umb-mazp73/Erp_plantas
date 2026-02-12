import { useEffect, useMemo, useState, useCallback } from "react";
import { InventarioService } from "../services/inventarioService";
import type { Planta } from "../types/inventario.types";

interface ItemCarrito extends Planta {
    cantidad: number;
}

const ITEMS_POR_PAGINA = 8;
const IVA_RATE = 0.19;

export default function ControlFacturacion() {
    const [productos, setProductos] = useState<Planta[]>([]);
    const [carrito, setCarrito] = useState<ItemCarrito[]>([]);
    const [clienteNombre, setClienteNombre] = useState("");
    const [clienteId, setClienteId] = useState("");
    const [busqueda, setBusqueda] = useState("");
    const [paginaActual, setPaginaActual] = useState(1);
    const [pago, setPago] = useState<number>(0);
    const [loading, setLoading] = useState(false);

    const cargarInventario = useCallback(async () => {
        try {
            const data = await InventarioService.getInventario();
            setProductos(data);
        } catch (error) {
            alert("Error cargando inventario");
        }
    }, []);

    useEffect(() => {
        cargarInventario();
    }, [cargarInventario]);

    const productosFiltrados = useMemo(() => {
        return productos.filter((p) =>
            p.comun.toLowerCase().includes(busqueda.toLowerCase())
        );
    }, [productos, busqueda]);

    const totalPaginas = Math.ceil(
        productosFiltrados.length / ITEMS_POR_PAGINA
    );

    const productosPaginados = useMemo(() => {
        const inicio = (paginaActual - 1) * ITEMS_POR_PAGINA;
        return productosFiltrados.slice(inicio, inicio + ITEMS_POR_PAGINA);
    }, [productosFiltrados, paginaActual]);

    const agregar = (planta: Planta) => {
        if (planta.stock === 0) return;

        setCarrito((prev) => {
            const existe = prev.find((p) => p.id === planta.id);

            if (existe) {
                if (existe.cantidad >= planta.stock) {
                    alert("No hay más stock disponible");
                    return prev;
                }

                return prev.map((p) =>
                    p.id === planta.id
                        ? { ...p, cantidad: p.cantidad + 1 }
                        : p
                );
            }

            return [...prev, { ...planta, cantidad: 1 }];
        });
    };

    const disminuir = (id: string) => {
        setCarrito((prev) =>
            prev
                .map((p) =>
                    p.id === id ? { ...p, cantidad: p.cantidad - 1 } : p
                )
                .filter((p) => p.cantidad > 0)
        );
    };

    const subtotal = useMemo(
        () =>
            carrito.reduce(
                (acc, p) => acc + p.precio * p.cantidad,
                0
            ),
        [carrito]
    );

    const iva = subtotal * IVA_RATE;
    const total = subtotal + iva;
    const cambio = pago > total ? pago - total : 0;

    const finalizar = async () => {
        if (!clienteNombre || !clienteId) {
            alert("Ingrese los datos del cliente");
            return;
        }

        if (pago < total) {
            alert("Pago insuficiente");
            return;
        }

        try {
            setLoading(true);

            for (const item of carrito) {
                const nuevoStock = item.stock - item.cantidad;
                await InventarioService.actualizarStock(
                    item.id,
                    nuevoStock
                );
            }

            await cargarInventario();

            alert(`Venta exitosa ✅ Cambio: $${cambio.toFixed(2)}`);

            setCarrito([]);
            setPago(0);
            setClienteId("");
            setClienteNombre("");
        } catch (error: any) {
            alert(error.message || "Error procesando venta");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex flex-col md:flex-row text-sm">

            <div className="flex-1 p-6">
                <h1 className="text-xl font-semibold mb-4">
                    Control de facturación
                </h1>

                <input
                    type="text"
                    placeholder="Buscar producto..."
                    value={busqueda}
                    onChange={(e) => {
                        setBusqueda(e.target.value);
                        setPaginaActual(1);
                    }}
                    className="w-full border rounded-lg px-3 py-2 mb-4 focus:ring-2 focus:ring-green-500 outline-none"
                />

                <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-4">
                    {productosPaginados.map((planta) => {
                        const agotado = planta.stock === 0;

                        return (
                            <div
                                key={planta.id}
                                className={`rounded-xl p-3 border shadow-sm flex flex-col transition
                ${agotado
                                        ? "bg-gray-100 opacity-60"
                                        : "bg-white"}
                `}
                            >
                                <p className="text-xs">
                                    Stock:{" "}
                                    <span
                                        className={
                                            agotado
                                                ? "text-red-500 font-semibold"
                                                : "text-green-600"
                                        }
                                    >
                                        {planta.stock}
                                    </span>
                                </p>

                                <div className="h-20 bg-gray-100 rounded-lg flex items-center justify-center text-xs text-gray-400 my-2">
                                    Imagen
                                </div>

                                <h3 className="font-medium">
                                    {planta.comun}
                                </h3>

                                <p className="text-green-600 font-bold">
                                    ${planta.precio.toLocaleString()}
                                </p>

                                <button
                                    disabled={agotado}
                                    onClick={() => agregar(planta)}
                                    className="mt-auto bg-green-600 hover:bg-green-700 disabled:bg-gray-400 disabled:cursor-not-allowed text-white py-1.5 rounded-lg text-xs transition"
                                >
                                    {agotado ? "Agotado" : "Agregar"}
                                </button>
                            </div>
                        );
                    })}
                </div>

                <div className="flex justify-center gap-2 mt-6">
                    {Array.from({ length: totalPaginas }).map(
                        (_, i) => (
                            <button
                                key={i}
                                onClick={() => setPaginaActual(i + 1)}
                                className={`px-3 py-1 rounded text-xs 
                ${paginaActual === i + 1
                                        ? "bg-green-600 text-white"
                                        : "border hover:bg-gray-100"}
                `}
                            >
                                {i + 1}
                            </button>
                        )
                    )}
                </div>
            </div>

            <div className="w-full md:w-[340px] border-t md:border-t-0 md:border-l bg-white flex flex-col">
                <div className="p-4 border-b">
                    <h2 className="font-semibold">Carrito</h2>
                </div>

                <div className="p-4 space-y-2 border-b">
                    <input
                        type="text"
                        placeholder="Nombre Cliente"
                        value={clienteNombre}
                        onChange={(e) =>
                            setClienteNombre(e.target.value)
                        }
                        className="w-full border rounded-lg p-2 text-xs"
                    />
                    <input
                        type="text"
                        placeholder="ID Cliente"
                        value={clienteId}
                        onChange={(e) =>
                            setClienteId(e.target.value)
                        }
                        className="w-full border rounded-lg p-2 text-xs"
                    />
                </div>

                <div className="flex-1 overflow-y-auto p-4 space-y-2">
                    {carrito.map((item) => (
                        <div
                            key={item.id}
                            className="border rounded-lg p-2 flex justify-between items-center"
                        >
                            <div>
                                <p className="text-xs font-medium">
                                    {item.comun}
                                </p>
                                <p className="text-[10px] text-gray-500">
                                    ${item.precio.toLocaleString()}
                                </p>
                            </div>

                            <div className="flex items-center gap-2">
                                <button
                                    onClick={() => disminuir(item.id)}
                                    className="w-6 h-6 border rounded text-xs"
                                >
                                    -
                                </button>
                                <span className="text-xs">
                                    {item.cantidad}
                                </span>
                            </div>
                        </div>
                    ))}
                </div>

                <div className="p-4 border-t space-y-2">
                    <div className="flex justify-between text-xs">
                        <span>Subtotal</span>
                        <span>${subtotal.toLocaleString()}</span>
                    </div>

                    <div className="flex justify-between text-xs text-gray-500">
                        <span>IVA</span>
                        <span>${iva.toLocaleString()}</span>
                    </div>

                    <div className="flex justify-between font-semibold">
                        <span>Total</span>
                        <span className="text-green-600">
                            ${total.toLocaleString()}
                        </span>
                    </div>

                    <input
                        type="number"
                        placeholder="Pagó con..."
                        value={pago || ""}
                        onChange={(e) =>
                            setPago(Number(e.target.value))
                        }
                        className="w-full border rounded-lg p-2 text-xs"
                    />

                    <div className="flex justify-between text-xs">
                        <span>Cambio</span>
                        <span className="text-green-600 font-semibold">
                            ${cambio.toLocaleString()}
                        </span>
                    </div>

                    <button
                        onClick={finalizar}
                        disabled={loading}
                        className="w-full bg-green-600 hover:bg-green-700 disabled:bg-gray-400 text-white py-2 rounded-xl font-semibold transition"
                    >
                        {loading
                            ? "Procesando..."
                            : "Finalizar Venta"}
                    </button>
                </div>
            </div>
        </div>
    );
}
