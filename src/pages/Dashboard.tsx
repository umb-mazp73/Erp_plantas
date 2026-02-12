import React, { useEffect, useMemo, useState } from "react";
import { DollarSign, AlertTriangle, Users } from "lucide-react";
import { InventarioService } from "../services/inventarioService";
import type { Planta } from "../types/inventario.types";
import {
    BarChart,
    Bar,
    XAxis,
    Tooltip,
    ResponsiveContainer,
    PieChart,
    Pie,
    Cell,
} from "recharts";

const Dashboard: React.FC = () => {
    const [inventario, setInventario] = useState<Planta[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            const data = await InventarioService.getInventario();
            setInventario(data);
            setLoading(false);
        };
        fetchData();
    }, []);

    const totalUnidades = useMemo(() => {
        return inventario.reduce((acc, p) => acc + Number(p.stock), 0);
    }, [inventario]);

    const valorInventario = useMemo(() => {
        return inventario.reduce(
            (acc, p) => acc + Number(p.stock) * Number(p.price),
            0
        );
    }, [inventario]);

    const alertas = useMemo(() => {
        return inventario.filter((p) => p.status === "AGOTADO").length;
    }, [inventario]);


    const usuariosSemana = [
        { dia: "LUN", usuarios: 12 },
        { dia: "MAR", usuarios: 18 },
        { dia: "MIE", usuarios: 15 },
        { dia: "JUE", usuarios: 22 },
        { dia: "VIE", usuarios: 10 },
        { dia: "SAB", usuarios: 25 },
        { dia: "DOM", usuarios: 8 },
    ];

    const stockPorEstado = useMemo(() => {
        const estados = {
            OPTIMO: 0,
            MEDIO: 0,
            BAJO: 0,
            AGOTADO: 0,
        };

        inventario.forEach((p) => {
            estados[p.status] += 1;
        });

        return [
            { name: "Óptimo", value: estados.OPTIMO },
            { name: "Medio", value: estados.MEDIO },
            { name: "Bajo", value: estados.BAJO },
            { name: "Agotado", value: estados.AGOTADO },
        ];
    }, [inventario]);

    const COLORS = ["#22c55e", "#eab308", "#f97316", "#ef4444"];

    if (loading) return <p className="p-6">Cargando dashboard...</p>;

    return (
        <div className="p-6 space-y-6 bg-gray-50 min-h-screen">

            <div className="mb-6">
                <p className="text-xs text-gray-400">
                    ERP / <span className="text-gray-600">Dashboard</span>
                </p>
                <h1 className="text-xl font-semibold mt-1">
                    Dashboard
                </h1>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">

                <Card
                    title="Valor Inventario"
                    value={`$${valorInventario.toLocaleString(undefined, {
                        minimumFractionDigits: 2,
                    })}`}
                    icon={<DollarSign className="text-green-600" />}
                />

                <Card
                    title="Unidades en Stock"
                    value={totalUnidades}
                    icon={<Users className="text-blue-600" />}
                />

                <Card
                    title="Productos Agotados"
                    value={alertas}
                    icon={<AlertTriangle className="text-red-500" />}
                />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

                <div className="bg-white p-6 rounded-xl shadow-sm border">
                    <h2 className="text-lg font-semibold mb-4">
                        Tendencias de Usuarios
                    </h2>

                    <ResponsiveContainer width="100%" height={300}>
                        <BarChart data={usuariosSemana}>
                            <XAxis dataKey="dia" />
                            <Tooltip />
                            <Bar dataKey="usuarios" fill="#86efac" radius={[6, 6, 0, 0]} />
                        </BarChart>
                    </ResponsiveContainer>
                </div>

                <div className="bg-white p-6 rounded-xl shadow-sm border">
                    <h2 className="text-lg font-semibold mb-4">
                        Stock por Estado
                    </h2>

                    <ResponsiveContainer width="100%" height={300}>
                        <PieChart>
                            <Pie
                                data={stockPorEstado}
                                dataKey="value"
                                innerRadius={70}
                                outerRadius={100}
                                paddingAngle={4}
                            >
                                {stockPorEstado.map((_, index) => (
                                    <Cell key={index} fill={COLORS[index]} />
                                ))}
                            </Pie>
                            <Tooltip />
                        </PieChart>
                    </ResponsiveContainer>

                    <div className="mt-4 space-y-2">
                        {stockPorEstado.map((estado, i) => (
                            <div key={i} className="flex justify-between text-sm">
                                <span className="flex items-center gap-2">
                                    <span
                                        className="w-3 h-3 rounded-full"
                                        style={{ backgroundColor: COLORS[i] }}
                                    />
                                    {estado.name}
                                </span>
                                <span>{estado.value}</span>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
};

const Card = ({
    title,
    value,
    icon,
}: {
    title: string;
    value: any;
    icon: React.ReactNode;
}) => (
    <div className="bg-white p-6 rounded-xl shadow-sm border flex justify-between items-center">
        <div>
            <p className="text-sm text-gray-500">{title}</p>
            <p className="text-2xl font-semibold mt-1">{value}</p>
        </div>
        <div className="bg-gray-100 p-3 rounded-lg">
            {icon}
        </div>
    </div>
);

export default Dashboard;
