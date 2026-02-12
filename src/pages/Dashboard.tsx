import React, { useEffect, useMemo, useState } from "react";
import { DollarSign, AlertTriangle, Package } from "lucide-react";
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

import { InventarioService } from "../services/inventarioService";
import { AuthService } from "../services/authService";
import type { Planta } from "../types/inventario.types";
import type { User } from "../types/auth.types";

const Dashboard: React.FC = () => {
    const [inventario, setInventario] = useState<Planta[]>([]);
    const [usuarios, setUsuarios] = useState<User[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [invData, userData] = await Promise.all([
                    InventarioService.getInventario(),
                    AuthService.getUsuarios(),
                ]);

                setInventario(invData);
                setUsuarios(userData);
            } catch (err: any) {
                console.error(err);
                setError("Error cargando el dashboard");
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, []);

    const totalUnidades = useMemo(
        () => inventario.reduce((acc, p) => acc + p.stock, 0),
        [inventario]
    );

    const valorInventario = useMemo(
        () =>
            inventario.reduce(
                (acc, p) => acc + p.stock * p.precio,
                0
            ),
        [inventario]
    );

    const productosAgotados = useMemo(
        () => inventario.filter((p) => p.stock === 0).length,
        [inventario]
    );

    const usuariosPorRol = useMemo(() => {
        const conteo: Record<string, number> = {};

        usuarios.forEach((u) => {
            conteo[u.rol] = (conteo[u.rol] || 0) + 1;
        });

        return Object.entries(conteo).map(([rol, cantidad]) => ({
            rol,
            cantidad,
        }));
    }, [usuarios]);

    const stockPorEstado = useMemo(() => {
        const estados = {
            OPTIMO: 0,
            MEDIO: 0,
            BAJO: 0,
            AGOTADO: 0,
        };

        inventario.forEach((p) => {
            if (p.stock === 0) {
                estados.AGOTADO++;
            } else if (p.stock <= 5) {
                estados.BAJO++;
            } else if (p.stock <= 15) {
                estados.MEDIO++;
            } else {
                estados.OPTIMO++;
            }
        });

        return [
            { name: "Óptimo", value: estados.OPTIMO },
            { name: "Medio", value: estados.MEDIO },
            { name: "Bajo", value: estados.BAJO },
            { name: "Agotado", value: estados.AGOTADO },
        ];
    }, [inventario]);

    const COLORS = ["#22c55e", "#eab308", "#f97316", "#ef4444"];



    if (loading)
        return <p className="p-6 text-gray-500">Cargando dashboard...</p>;

    if (error)
        return <p className="p-6 text-red-500">{error}</p>;


    return (
        <div className="p-6 space-y-8 bg-gray-50 min-h-screen">

            <div>
                <p className="text-xs text-gray-400">
                    ERP / <span className="text-gray-600">Dashboard</span>
                </p>
                <h1 className="text-2xl font-semibold mt-1">
                    Dashboard General
                </h1>
            </div>


            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <Card
                    title="Valor Total Inventario"
                    value={`$${valorInventario.toLocaleString(undefined, {
                        minimumFractionDigits: 2,
                    })}`}
                    icon={<DollarSign className="text-green-600" />}
                />

                <Card
                    title="Unidades en Stock"
                    value={totalUnidades}
                    icon={<Package className="text-blue-600" />}
                />

                <Card
                    title="Productos Agotados"
                    value={productosAgotados}
                    icon={<AlertTriangle className="text-red-500" />}
                />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

                <ChartContainer title="Usuarios por Rol">
                    <ResponsiveContainer width="100%" height={300}>
                        <BarChart data={usuariosPorRol}>
                            <XAxis dataKey="rol" />
                            <Tooltip />
                            <Bar
                                dataKey="cantidad"
                                fill="#86efac"
                                radius={[6, 6, 0, 0]}
                            />
                        </BarChart>
                    </ResponsiveContainer>
                </ChartContainer>

                <ChartContainer title="Stock por Estado">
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
                </ChartContainer>
            </div>
        </div>
    );
};

export default Dashboard;

interface CardProps {
    title: string;
    value: string | number;
    icon: React.ReactNode;
}

const Card: React.FC<CardProps> = ({ title, value, icon }) => (
    <div className="bg-white p-6 rounded-xl shadow-sm border flex justify-between items-center hover:shadow-md transition">
        <div>
            <p className="text-sm text-gray-500">{title}</p>
            <p className="text-2xl font-semibold mt-1">{value}</p>
        </div>
        <div className="bg-gray-100 p-3 rounded-lg">
            {icon}
        </div>
    </div>
);

interface ChartContainerProps {
    title: string;
    children: React.ReactNode;
}

const ChartContainer: React.FC<ChartContainerProps> = ({
    title,
    children,
}) => (
    <div className="bg-white p-6 rounded-xl shadow-sm border">
        <h2 className="text-lg font-semibold mb-4">{title}</h2>
        {children}
    </div>
);
