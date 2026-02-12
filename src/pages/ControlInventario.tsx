import React, { useEffect, useMemo, useState } from "react";
import {
    Plus,
    Search,
    SlidersHorizontal,
    Pencil,
    Trash2,
} from "lucide-react";
import { InventarioService } from "../services/inventarioService";
import { AuthService } from "../services/authService";
import type { Planta, Status } from "../types/inventario.types";

import CreatePlantaWizard from "../components/Inventory/CreateInventory";
import EditPlantaForm from "../components/Inventory/EditInventory";

const ITEMS_PER_PAGE = 6;

const getStatusFromStock = (stock: number): Status => {
    if (stock === 0) return "AGOTADO";
    if (stock <= 5) return "BAJO";
    if (stock <= 15) return "MEDIO";
    return "OPTIMO";
};

const getBarColor = (status: Status) => {
    switch (status) {
        case "OPTIMO":
            return "bg-green-500";
        case "MEDIO":
            return "bg-yellow-500";
        case "BAJO":
            return "bg-orange-500";
        case "AGOTADO":
            return "bg-red-500";
    }
};

const ControlInventario: React.FC = () => {
    const isAdmin = AuthService.isAdmin();

    const [inventario, setInventario] = useState<Planta[]>([]);
    const [loading, setLoading] = useState(true);

    const [search, setSearch] = useState("");
    const [filterStatus, setFilterStatus] = useState<Status | "TODOS">("TODOS");
    const [currentPage, setCurrentPage] = useState(1);

    const [showCreate, setShowCreate] = useState(false);
    const [editId, setEditId] = useState<string | null>(null);

    const fetchInventario = async () => {
        try {
            const data = await InventarioService.getInventario();
            setInventario(data);
        } catch (error) {
            console.error("Error cargando inventario:", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchInventario();
    }, []);

    const inventarioFiltrado = useMemo(() => {
        return [...inventario]
            .reverse()
            .filter(
                (p) =>
                    p.botanico.toLowerCase().includes(search.toLowerCase()) ||
                    p.comun.toLowerCase().includes(search.toLowerCase()) ||
                    p.sku.toLowerCase().includes(search.toLowerCase())
            )
            .filter((p) =>
                filterStatus === "TODOS"
                    ? true
                    : getStatusFromStock(p.stock) === filterStatus
            );
    }, [inventario, search, filterStatus]);

    useEffect(() => {
        setCurrentPage(1);
    }, [search, filterStatus]);

    const totalPages = Math.ceil(inventarioFiltrado.length / ITEMS_PER_PAGE);

    const paginatedData = inventarioFiltrado.slice(
        (currentPage - 1) * ITEMS_PER_PAGE,
        currentPage * ITEMS_PER_PAGE
    );

    const total = inventarioFiltrado.length;
    const bajo = inventarioFiltrado.filter(
        (p) => getStatusFromStock(p.stock) === "BAJO"
    ).length;
    const agotado = inventarioFiltrado.filter(
        (p) => getStatusFromStock(p.stock) === "AGOTADO"
    ).length;
    const medio = inventarioFiltrado.filter(
        (p) => getStatusFromStock(p.stock) === "MEDIO"
    ).length;
    const optimo = inventarioFiltrado.filter(
        (p) => getStatusFromStock(p.stock) === "OPTIMO"
    ).length;

    const valor = inventarioFiltrado.reduce(
        (acc, p) => acc + p.precio * p.stock,
        0
    );

    const handleDelete = async (id: string) => {
        if (!isAdmin) {
            alert("No tienes permisos para eliminar");
            return;
        }

        const ok = confirm("¿Seguro que deseas eliminar esta planta?");
        if (!ok) return;

        try {
            await InventarioService.eliminarPlanta(id);
            setInventario((prev) => prev.filter((p) => p.id !== id));
        } catch (error: any) {
            alert(error.message || "Error al eliminar");
        }
    };

    if (loading) return <p className="p-6">Cargando...</p>;

    return (
        <div className="p-6">

            <div className="flex flex-col md:flex-row md:justify-between gap-4 mb-6">
                <div>
                    <p className="text-sm text-gray-400">
                        ERP / <span className="text-gray-600">Control de Inventario</span>
                    </p>
                    <h1 className="text-2xl font-semibold mt-1">
                        Control de Inventario
                    </h1>
                </div>

                <button
                    onClick={() => setShowCreate(true)}
                    className="flex items-center gap-2 bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded-lg text-sm shadow"
                >
                    <Plus size={18} /> Nueva Planta
                </button>
            </div>

            <div className="flex flex-col sm:flex-row gap-4 mb-6">
                <div className="flex items-center border rounded-lg flex-1">
                    <Search className="ml-2 text-gray-400" />
                    <input
                        className="px-4 py-2 outline-none flex-1"
                        placeholder="Buscar por botánico, común o SKU..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />
                </div>

                <div className="flex items-center border rounded-lg">
                    <SlidersHorizontal className="ml-3 text-gray-400" size={18} />
                    <select
                        value={filterStatus}
                        onChange={(e) =>
                            setFilterStatus(e.target.value as Status | "TODOS")
                        }
                        className="px-3 py-2 outline-none bg-transparent"
                    >
                        <option value="TODOS">Todos</option>
                        <option value="OPTIMO">Óptimo</option>
                        <option value="MEDIO">Medio</option>
                        <option value="BAJO">Bajo</option>
                        <option value="AGOTADO">Agotado</option>
                    </select>
                </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 mb-6">
                <Card title="Total Especies" value={total} />
                {isAdmin && (
                    <Card
                        title="Valor Inventario"
                        value={`$${valor.toLocaleString()}`}
                    />
                )}
                <Card title="Óptimo" value={optimo} color="text-green-600" />
                <Card title="Medio" value={medio} color="text-yellow-600" />
                <Card
                    title="Bajo / Agotado"
                    value={bajo + agotado}
                    color="text-red-600"
                />
            </div>

            <div className="bg-white rounded-xl shadow-sm border overflow-x-auto">
                <table className="w-full text-sm">
                    <thead className="bg-gray-50 text-xs uppercase text-gray-500">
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
                        {paginatedData.map((p) => {
                            const status = getStatusFromStock(p.stock);
                            return (
                                <tr key={p.id} className="border-t hover:bg-gray-50">
                                    <td className="px-6 py-4 text-gray-400">{p.id}</td>
                                    <td className="px-6 py-4 italic">{p.botanico}</td>
                                    <td className="px-6 py-4">{p.comun}</td>
                                    <td className="px-6 py-4 text-gray-500">{p.sku}</td>
                                    <td className="px-6 py-4">
                                        <div className="flex items-center gap-3">
                                            <div className="w-24 bg-gray-200 h-2 rounded-full">
                                                <div
                                                    className={`h-2 rounded-full ${getBarColor(status)}`}
                                                    style={{
                                                        width: `${Math.min((p.stock / 20) * 100, 100)}%`,
                                                    }}
                                                />
                                            </div>
                                            <span className="w-6 text-right">{p.stock}</span>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 font-medium">
                                        ${p.precio.toFixed(2)}
                                    </td>
                                    <td className="px-6 py-4 flex justify-center gap-3">
                                        <button
                                            onClick={() => setEditId(p.id)}
                                            className="hover:text-blue-600"
                                        >
                                            <Pencil size={16} />
                                        </button>

                                        {isAdmin && (
                                            <button
                                                onClick={() => handleDelete(p.id)}
                                                className="hover:text-red-600"
                                            >
                                                <Trash2 size={16} />
                                            </button>
                                        )}
                                    </td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>

            {totalPages > 1 && (
                <div className="flex justify-end items-center gap-1 mt-4">
                    <button
                        disabled={currentPage === 1}
                        onClick={() => setCurrentPage((p) => p - 1)}
                        className="px-2 py-1 text-xs border rounded disabled:opacity-40 hover:bg-gray-100"
                    >
                        ←
                    </button>

                    {Array.from({ length: totalPages }).map((_, i) => (
                        <button
                            key={i}
                            onClick={() => setCurrentPage(i + 1)}
                            className={`px-3 py-1 text-sm border rounded ${currentPage === i + 1
                                ? "bg-green-500 text-white border-green-500"
                                : "hover:bg-gray-100"
                                }`}
                        >
                            {i + 1}
                        </button>
                    ))}

                    <button
                        disabled={currentPage === totalPages}
                        onClick={() => setCurrentPage((p) => p + 1)}
                        className="px-2 py-1 text-xs border rounded disabled:opacity-40 hover:bg-gray-100"
                    >
                        →
                    </button>
                </div>
            )}

            {showCreate && (
                <CreatePlantaWizard
                    onClose={() => setShowCreate(false)}
                    onSuccess={fetchInventario}
                />
            )}

            {editId && (
                <EditPlantaForm
                    plantaId={editId}
                    onClose={() => setEditId(null)}
                    onSuccess={fetchInventario}
                />
            )}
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
