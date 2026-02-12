import React, { useEffect, useMemo, useState } from "react";
import {
    Plus,
    Search,
    SlidersHorizontal,
    Pencil,
    Trash2,
} from "lucide-react";
import { InventarioService } from "../services/inventarioService";
import type { Planta, Status } from "../types/inventario.types";

const ITEMS_PER_PAGE = 3;

const getStatusFromStock = (stock: number): Status => {
    if (stock === 0) return "AGOTADO";
    if (stock <= 5) return "BAJO";
    if (stock <= 15) return "MEDIO";
    return "OPTIMO";
};

const getBarColor = (status: Status) => {
    switch (status) {
        case "OPTIMO": return "bg-green-500";
        case "MEDIO": return "bg-yellow-500";
        case "BAJO": return "bg-orange-500";
        case "AGOTADO": return "bg-red-500";
    }
};

const ControlInventario: React.FC = () => {
    const [inventario, setInventario] = useState<Planta[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");
    const [filterStatus, setFilterStatus] = useState<Status | "TODOS">("TODOS");
    const [currentPage, setCurrentPage] = useState(1);

    useEffect(() => {
        const fetchInventario = async () => {
            const data = await InventarioService.getInventario();
            setInventario(data);
            setLoading(false);
        };
        fetchInventario();
    }, []);

    const inventarioFiltrado = useMemo(() => {
        return inventario
            .filter((planta) =>
                planta.botanico.toLowerCase().includes(search.toLowerCase()) ||
                planta.comun.toLowerCase().includes(search.toLowerCase()) ||
                planta.sku.toLowerCase().includes(search.toLowerCase())
            )
            .filter((planta) =>
                filterStatus === "TODOS"
                    ? true
                    : getStatusFromStock(planta.stock) === filterStatus
            );
    }, [inventario, search, filterStatus]);


    useEffect(() => {
        setCurrentPage(1);
    }, [search]);

    const totalPages = Math.ceil(inventarioFiltrado.length / ITEMS_PER_PAGE);

    const paginatedData = inventarioFiltrado.slice(
        (currentPage - 1) * ITEMS_PER_PAGE,
        currentPage * ITEMS_PER_PAGE
    );

    const total = inventarioFiltrado.length;
    const bajo = inventarioFiltrado.filter(p => getStatusFromStock(p.stock) === "BAJO").length;
    const agotado = inventarioFiltrado.filter(p => getStatusFromStock(p.stock) === "AGOTADO").length;
    const medio = inventarioFiltrado.filter(p => getStatusFromStock(p.stock) === "MEDIO").length;
    const optimo = inventarioFiltrado.filter(p => getStatusFromStock(p.stock) === "OPTIMO").length;
    const valor = inventarioFiltrado.reduce((acc, p) => acc + p.price * p.stock, 0);

    if (loading) return <p className="p-6">Cargando...</p>;

    return (
        <div className="p-6">

            <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-6 gap-4">
                <div>
                    <p className="text-sm text-gray-400">
                        ERP / <span className="text-gray-600">Control de Inventario</span>
                    </p>
                    <h1 className="text-2xl font-semibold mt-1">Control de Inventario</h1>
                </div>

                <button className="flex items-center gap-2 bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded-lg text-sm shadow">
                    <Plus size={18} />
                    Nueva Planta
                </button>
            </div>


            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 mb-6">
                <Card title="Total Especies" value={total} />
                <Card title="Valor Inventario" value={`$${valor.toLocaleString()}`} />
                <Card title="Óptimo" value={optimo} color="text-green-600" />
                <Card title="Medio" value={medio} color="text-yellow-600" />
                <Card title="Bajo / Agotado" value={bajo + agotado} color="text-red-500" />
            </div>

            <div className="bg-white rounded-xl shadow-sm border p-4 mb-6 flex flex-col lg:flex-row gap-4 lg:items-center lg:justify-between">
                <div className="relative w-full lg:w-1/3">
                    <Search className="absolute left-3 top-2.5 text-gray-400" size={18} />
                    <input
                        type="text"
                        placeholder="Buscar por nombre o SKU..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className="w-full pl-10 pr-4 py-2 border rounded-lg text-sm focus:ring-2 focus:ring-green-500 outline-none"
                    />
                </div>

                <div className="relative w-full sm:w-auto">
                    <SlidersHorizontal
                        size={16}
                        className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none"
                    />

                    <select
                        value={filterStatus}
                        onChange={(e) => setFilterStatus(e.target.value as any)}
                        className="appearance-none border pl-9 pr-8 py-2 rounded-lg text-sm 
                   focus:ring-2 focus:ring-green-500 outline-none 
                   bg-white"
                    >
                        <option value="TODOS">Todos</option>
                        <option value="OPTIMO">Óptimo</option>
                        <option value="MEDIO">Medio</option>
                        <option value="BAJO">Bajo</option>
                        <option value="AGOTADO">Agotado</option>
                    </select>

                    <span className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 text-xs pointer-events-none">
                        ▾
                    </span>
                </div>


            </div>

            <div className="bg-white rounded-xl shadow-sm border overflow-x-auto">
                <table className="w-full text-sm">
                    <thead className="text-xs text-gray-500 uppercase bg-gray-50">
                        <tr>
                            <th className="px-6 py-4 text-left">ID</th>
                            <th className="px-6 py-4 text-left">Botánico</th>
                            <th className="px-6 py-4 text-left">Común</th>
                            <th className="px-6 py-4 text-left">SKU</th>
                            <th className="px-6 py-4 text-left">Stock</th>
                            <th className="px-6 py-4 text-left">Precio</th>
                            <th className="px-6 py-4 text-center">Acciones</th>
                        </tr>
                    </thead>

                    <tbody>
                        {paginatedData.map((planta) => {
                            const status = getStatusFromStock(planta.stock);
                            return (
                                <tr key={planta.id} className="border-t hover:bg-gray-50">
                                    <td className="px-6 py-4 text-gray-400">{planta.id}</td>
                                    <td className="px-6 py-4 italic">{planta.botanico}</td>
                                    <td className="px-6 py-4">{planta.comun}</td>
                                    <td className="px-6 py-4 text-gray-500">{planta.sku}</td>

                                    <td className="px-6 py-4">
                                        <div className="flex items-center gap-3">

                                            <div className="w-24 bg-gray-200 h-2 rounded-full">
                                                <div
                                                    className={`h-2 rounded-full ${getBarColor(status)}`}
                                                    style={{ width: `${Math.min((planta.stock / 20) * 100, 100)}%` }}
                                                />
                                            </div>

                                            <span className="text-sm font-medium text-gray-700 w-6 text-right">
                                                {planta.stock}
                                            </span>

                                        </div>
                                    </td>

                                    <td className="px-6 py-4 font-medium">
                                        ${planta.price.toFixed(2)}
                                    </td>

                                    <td className="px-6 py-4 flex justify-center gap-3">
                                        <button className="text-gray-500 hover:text-blue-600">
                                            <Pencil size={16} />
                                        </button>
                                        <button className="text-gray-500 hover:text-red-600">
                                            <Trash2 size={16} />
                                        </button>
                                    </td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mt-6 gap-4">

                <p className="text-sm text-gray-500">
                    Mostrando{" "}
                    <span className="font-medium text-gray-700">
                        {(currentPage - 1) * ITEMS_PER_PAGE + 1}–
                        {Math.min(currentPage * ITEMS_PER_PAGE, total)}
                    </span>{" "}
                    de{" "}
                    <span className="font-medium text-gray-700">
                        {total}
                    </span>{" "}
                    resultados
                </p>

                <div className="flex items-center gap-1">

                    <button
                        onClick={() => setCurrentPage((p) => p - 1)}
                        disabled={currentPage === 1}
                        className="w-8 h-8 flex items-center justify-center rounded-md 
                 text-gray-500 hover:bg-gray-100 
                 disabled:opacity-30 disabled:cursor-not-allowed transition"
                    >
                        ‹
                    </button>

                    {Array.from({ length: totalPages }, (_, i) => {
                        const page = i + 1;
                        return (
                            <button
                                key={page}
                                onClick={() => setCurrentPage(page)}
                                className={`w-8 h-8 flex items-center justify-center text-sm rounded-md transition
            ${currentPage === page
                                        ? "bg-green-500 text-white"
                                        : "text-gray-600 hover:bg-gray-100"
                                    }`}
                            >
                                {page}
                            </button>
                        );
                    })}

                    <button
                        onClick={() => setCurrentPage((p) => p + 1)}
                        disabled={currentPage === totalPages}
                        className="w-8 h-8 flex items-center justify-center rounded-md 
                 text-gray-500 hover:bg-gray-100 
                 disabled:opacity-30 disabled:cursor-not-allowed transition"
                    >
                        ›
                    </button>

                </div>
            </div>


        </div>
    );
};

const Card = ({
    title,
    value,
    color = "text-gray-900",
}: {
    title: string;
    value: any;
    color?: string;
}) => (
    <div className="bg-white p-5 rounded-xl shadow-sm border">
        <p className="text-sm text-gray-500">{title}</p>
        <p className={`text-xl font-semibold mt-1 ${color}`}>{value}</p>
    </div>
);

export default ControlInventario;
