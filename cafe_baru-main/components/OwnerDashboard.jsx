import { useState, useEffect, useMemo } from 'react';
import { Bar } from 'react-chartjs-2';
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    BarElement,
    Title,
    Tooltip,
    Legend,
} from 'chart.js';
import { fetchActivityLogs } from '../utils/activityLogger';

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

function OwnerDashboard({ activeTab, orders = [] }) {
    const [logs, setLogs] = useState([]);
    const [roleFilter, setRoleFilter] = useState('all'); // 'all' | 'admin' | 'kasir'
    const [reportMode, setReportMode] = useState('daily'); // 'daily' (Per Hari) | 'monthly' (Per Bulan)
    const [loadingLogs, setLoadingLogs] = useState(true);

    useEffect(() => {
        loadLogs();
    }, [activeTab]);

    const loadLogs = async () => {
        setLoadingLogs(true);
        const data = await fetchActivityLogs();
        setLogs(data || []);
        setLoadingLogs(false);
    };

    // ================= REVISI POIN A: PROGRESS ADMIN & KASIR =================
    const filteredLogs = logs.filter((log) =>
        roleFilter === 'all' ? true : log.role === roleFilter
    );
    const adminLogsCount = logs.filter((l) => l.role === 'admin').length;
    const kasirLogsCount = logs.filter((l) => l.role === 'kasir' || l.role === 'user').length;

    // ================= REVISI POIN B: REKAP PENJUALAN KASIR (PER HARI & PER BULAN) =================
    const salesReport = useMemo(() => {
        const grouped = {};

        orders.forEach((order) => {
            const dateObj = new Date(order.created_at || Date.now());
            const key =
                reportMode === 'daily'
                    ? dateObj.toLocaleDateString('id-ID', {
                          day: '2-digit',
                          month: 'short',
                          year: 'numeric',
                      })
                    : dateObj.toLocaleDateString('id-ID', {
                          month: 'long',
                          year: 'numeric',
                      });

            if (!grouped[key]) {
                grouped[key] = {
                    periode: key,
                    jumlahTransaksi: 0,
                    totalOmzet: 0,
                };
            }

            grouped[key].jumlahTransaksi += 1;
            grouped[key].totalOmzet += Number(order.total_amount || order.total || 0);
        });

        return Object.values(grouped);
    }, [orders, reportMode]);

    const chartData = {
        labels: [...salesReport].reverse().map((r) => r.periode),
        datasets: [
            {
                label: reportMode === 'daily' ? 'Penjualan Kasir Per Hari (Rp)' : 'Penjualan Kasir Per Bulan (Rp)',
                data: [...salesReport].reverse().map((r) => r.totalOmzet),
                backgroundColor: '#4A3728',
                borderRadius: 8,
            },
        ],
    };

    return (
        <section className="flex-1 p-6 lg:p-10 overflow-y-auto custom-scroll space-y-8">
            {/* ==================== BAGIAN A: PROGRESS ADMIN & KASIR ==================== */}
            {activeTab === 'users' && (
                <>
                    <header className="flex flex-wrap justify-between items-end gap-4">
                        <div>
                            <h2 className="text-3xl font-extrabold text-gray-900 tracking-tight">
                                Progress Admin & Kasir
                            </h2>
                            <p className="text-gray-400 mt-1 font-medium">
                                Pemantauan riwayat pekerjaan akun Admin dan aktivitas transaksi Kasir
                            </p>
                        </div>
                        <button
                            onClick={loadLogs}
                            className="px-4 py-2.5 bg-white border border-gray-200 rounded-xl text-xs font-bold text-gray-700 hover:bg-gray-50 shadow-sm cursor-pointer"
                        >
                            🔄 Refresh Progress
                        </button>
                    </header>

                    {/* Kartu Ringkasan Progress */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm">
                            <p className="text-xs font-bold uppercase tracking-wider text-gray-400">
                                Total Progress Pekerjaan Admin
                            </p>
                            <p className="text-3xl font-black text-amber-700 mt-2">
                                {adminLogsCount} <span className="text-sm font-semibold text-gray-400">Aktivitas</span>
                            </p>
                        </div>
                        <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm">
                            <p className="text-xs font-bold uppercase tracking-wider text-gray-400">
                                Total Progress Transaksi Kasir
                            </p>
                            <p className="text-3xl font-black text-blue-700 mt-2">
                                {kasirLogsCount} <span className="text-sm font-semibold text-gray-400">Transaksi</span>
                            </p>
                        </div>
                    </div>

                    {/* Tab Filter Role */}
                    <div className="flex gap-2">
                        {[
                            { id: 'all', label: 'Semua Aktivitas' },
                            { id: 'admin', label: 'Progress Admin' },
                            { id: 'kasir', label: 'Progress Kasir' },
                        ].map((tab) => (
                            <button
                                key={tab.id}
                                onClick={() => setRoleFilter(tab.id)}
                                className={`px-5 py-2.5 rounded-xl text-sm font-bold transition-all cursor-pointer ${
                                    roleFilter === tab.id
                                        ? 'bg-[#4A3728] text-white shadow-md'
                                        : 'bg-white text-gray-500 border border-gray-100 hover:bg-gray-50'
                                }`}
                            >
                                {tab.label}
                            </button>
                        ))}
                    </div>

                    {/* Tabel Log Aktivitas */}
                    <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden">
                        <table className="w-full text-left text-sm">
                            <thead className="bg-gray-50 text-gray-400 text-xs uppercase font-bold">
                                <tr>
                                    <th className="px-6 py-4">Waktu</th>
                                    <th className="px-6 py-4">Akun</th>
                                    <th className="px-6 py-4">Role</th>
                                    <th className="px-6 py-4">Detail Progress</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100">
                                {loadingLogs ? (
                                    <tr>
                                        <td colSpan="4" className="px-6 py-8 text-center text-gray-400">
                                            Memuat data progress...
                                        </td>
                                    </tr>
                                ) : filteredLogs.length === 0 ? (
                                    <tr>
                                        <td colSpan="4" className="px-6 py-8 text-center text-gray-400">
                                            Belum ada catatan progress dari Admin maupun Kasir.
                                        </td>
                                    </tr>
                                ) : (
                                    filteredLogs.map((log) => (
                                        <tr key={log.id} className="hover:bg-gray-50/80">
                                            <td className="px-6 py-4 text-gray-500 whitespace-nowrap">
                                                {new Date(log.created_at).toLocaleString('id-ID')}
                                            </td>
                                            <td className="px-6 py-4 font-bold text-gray-800 capitalize">
                                                {log.user_name}
                                            </td>
                                            <td className="px-6 py-4">
                                                <span
                                                    className={`px-3 py-1 rounded-full text-[10px] font-black uppercase ${
                                                        log.role === 'admin'
                                                            ? 'bg-amber-100 text-amber-800'
                                                            : 'bg-blue-100 text-blue-800'
                                                    }`}
                                                >
                                                    {log.role}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 text-gray-700 font-medium">
                                                {log.action}
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </>
            )}

            {/* ==================== BAGIAN B: REKAP PENJUALAN KASIR ==================== */}
            {activeTab === 'report' && (
                <>
                    <header className="flex flex-wrap justify-between items-end gap-4">
                        <div>
                            <h2 className="text-3xl font-extrabold text-gray-900 tracking-tight">
                                Rekap Penjualan Kasir
                            </h2>
                            <p className="text-gray-400 mt-1 font-medium">
                                Laporan pemasukan penjualan dari akun Kasir ({reportMode === 'daily' ? 'Model Per Hari' : 'Model Per Bulan'})
                            </p>
                        </div>

                        {/* Toggle Per Hari / Per Bulan */}
                        <div className="flex bg-white p-1.5 rounded-2xl border border-gray-200 shadow-sm">
                            <button
                                onClick={() => setReportMode('daily')}
                                className={`px-5 py-2 rounded-xl text-sm font-bold transition-all cursor-pointer ${
                                    reportMode === 'daily'
                                        ? 'bg-[#4A3728] text-white shadow'
                                        : 'text-gray-500 hover:text-gray-800'
                                }`}
                            >
                                Laporan Per Hari
                            </button>
                            <button
                                onClick={() => setReportMode('monthly')}
                                className={`px-5 py-2 rounded-xl text-sm font-bold transition-all cursor-pointer ${
                                    reportMode === 'monthly'
                                        ? 'bg-[#4A3728] text-white shadow'
                                        : 'text-gray-500 hover:text-gray-800'
                                }`}
                            >
                                Laporan Per Bulan
                            </button>
                        </div>
                    </header>

                    {/* Grafik Tren Penjualan Kasir */}
                    <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm">
                        <h3 className="text-sm font-bold text-gray-700 mb-4">
                            Grafik Pendapatan Kasir ({reportMode === 'daily' ? 'Harian' : 'Bulanan'})
                        </h3>
                        <div className="h-72">
                            <Bar
                                data={chartData}
                                options={{
                                    responsive: true,
                                    maintainAspectRatio: false,
                                }}
                            />
                        </div>
                    </div>

                    {/* Tabel Rekap Penjualan Per Hari / Per Bulan */}
                    <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden">
                        <table className="w-full text-left text-sm">
                            <thead className="bg-gray-50 text-gray-400 text-xs uppercase font-bold">
                                <tr>
                                    <th className="px-6 py-4">
                                        {reportMode === 'daily' ? 'Tanggal Penjualan' : 'Bulan Penjualan'}
                                    </th>
                                    <th className="px-6 py-4">Jumlah Transaksi Kasir</th>
                                    <th className="px-6 py-4">Total Omzet Penjualan</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100">
                                {salesReport.length === 0 ? (
                                    <tr>
                                        <td colSpan="3" className="px-6 py-8 text-center text-gray-400">
                                            Belum ada data transaksi penjualan dari kasir.
                                        </td>
                                    </tr>
                                ) : (
                                    salesReport.map((row, index) => (
                                        <tr key={index} className="hover:bg-gray-50/80">
                                            <td className="px-6 py-4 font-bold text-gray-900">
                                                {row.periode}
                                            </td>
                                            <td className="px-6 py-4 text-gray-600 font-medium">
                                                {row.jumlahTransaksi} Transaksi
                                            </td>
                                            <td className="px-6 py-4 font-black text-[#4A3728] text-base">
                                                Rp {row.totalOmzet.toLocaleString('id-ID')}
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </>
            )}
        </section>
    );
}

export default OwnerDashboard;