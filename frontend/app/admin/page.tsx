'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  BarChart3,
  CheckCircle2,
  ClipboardList,
  FileText,
  Lock,
  Package,
  RefreshCw,
  ShieldCheck,
  Smartphone,
  Store,
  UserCog,
  Users,
} from 'lucide-react';
import { authApi, CustomerProfile } from '../../services/auth.api';
import { ordersApi, OrderItem } from '../../services/orders.api';
import { productsApi, ProductItem } from '../../services/products.api';

export default function AdminPortalPage() {
  const [users, setUsers] = useState<CustomerProfile[]>([]);
  const [products, setProducts] = useState<ProductItem[]>([]);
  const [orders, setOrders] = useState<OrderItem[]>([]);
  const [loading, setLoading] = useState(true);

  const loadDashboardData = async () => {
    setLoading(true);
    try {
      const userList = authApi.adminGetAllUsers();
      setUsers(userList);

      const [prodRes, orderList] = await Promise.all([
        productsApi.getForStaff().catch(() => ({ data: [] as ProductItem[], items: [] as ProductItem[] })),
        ordersApi.getAllForStaff().catch(() => [] as OrderItem[]),
      ]);

      const prodItems = (prodRes as any).data || (prodRes as any).items || [];
      setProducts(Array.isArray(prodItems) ? prodItems : []);
      setOrders(Array.isArray(orderList) ? orderList : []);
    } catch (err) {
      console.error('Lỗi tải dữ liệu Admin Portal:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboardData();
  }, []);

  const adminCount = users.filter((u) => u.role === 'ADMIN').length;
  const staffCount = users.filter((u) => u.role === 'NHAN_VIEN').length;
  const customerCount = users.filter((u) => u.role === 'KHACH_HANG').length;
  const lockedCount = users.filter((u) => u.trangthai === 'KHOA').length;

  const activeProducts = products.filter((p) => p.trangthai === 'DANG_BAN').length;
  const totalStock = products.reduce((sum, p) => sum + Number(p.soluongton || 0), 0);
  const pendingOrders = orders.filter((o) => o.trangthai === 'CHO_XAC_NHAN').length;

  const modules = [
    {
      title: 'Quản lý Tài khoản & Phân quyền',
      desc: 'Tạo tài khoản mới, phân vai trò (Admin / Nhân viên / Khách hàng), khóa hoặc mở khóa tài khoản.',
      href: '/admin/users',
      icon: UserCog,
      badge: `${users.length} tài khoản`,
      color: 'bg-purple-50 text-purple-700 border-purple-200',
    },
    {
      title: 'Quản lý Sản phẩm & Tồn kho',
      desc: 'Theo dõi danh mục dòng iPhone, phiên bản màu sắc/dung lượng, giá bán và số lượng tồn kho.',
      href: '/staff/products',
      icon: Smartphone,
      badge: `${activeProducts} đang bán`,
      color: 'bg-blue-50 text-blue-700 border-blue-200',
    },
    {
      title: 'Quản lý & Duyệt Đơn hàng',
      desc: 'Kiểm tra đơn hàng chờ xác nhận, duyệt xuất kho tự động hoặc hủy đơn hoàn trả tồn kho.',
      href: '/staff/orders',
      icon: ClipboardList,
      badge: `${pendingOrders} chờ duyệt`,
      color: 'bg-amber-50 text-amber-700 border-amber-200',
    },
    {
      title: 'Hóa đơn & Thống kê Doanh thu',
      desc: 'Tra cứu hóa đơn hợp lệ/đã hủy, in hóa đơn A4 và xem biểu đồ doanh thu toàn hệ thống.',
      href: '/staff/dashboard',
      icon: BarChart3,
      badge: 'Báo cáo',
      color: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-gray-100 pb-5">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full bg-purple-50 border border-purple-200 px-3 py-1 text-xs font-bold text-purple-700 mb-2">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Admin Portal · Hệ thống Quản Trị iStore</span>
          </div>
          <h1 className="text-2xl font-black text-gray-900 tracking-tight">
            Tổng quan Quản trị Hệ thống
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            Trung tâm điều phối tài khoản, phân quyền truy cập và giám sát hoạt động cửa hàng.
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <button
            onClick={loadDashboardData}
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-xs font-bold text-gray-700 hover:bg-gray-50 transition disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>Làm mới</span>
          </button>
          <Link
            href="/admin/users"
            className="inline-flex items-center gap-2 rounded-xl bg-purple-600 px-4 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-purple-700 transition no-underline"
          >
            <Users className="w-3.5 h-3.5" />
            <span>Quản lý tài khoản</span>
          </Link>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-2xl border border-gray-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-gray-400">
              Tổng tài khoản
            </span>
            <div className="h-9 w-9 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center">
              <Users className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3 text-2xl font-black text-gray-900">{users.length}</div>
          <div className="mt-1.5 text-xs text-gray-500">
            {adminCount} Admin · {staffCount} Nhân viên · {customerCount} Khách
          </div>
        </div>

        <div className="rounded-2xl border border-gray-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-gray-400">
              Trạng thái bảo mật
            </span>
            <div className="h-9 w-9 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center">
              <Lock className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3 text-2xl font-black text-gray-900">{lockedCount} bị khóa</div>
          <div className="mt-1.5 text-xs text-emerald-600 font-semibold flex items-center gap-1">
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>{users.length - lockedCount} tài khoản đang hoạt động</span>
          </div>
        </div>

        <div className="rounded-2xl border border-gray-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-gray-400">
              Kho sản phẩm iPhone
            </span>
            <div className="h-9 w-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
              <Package className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3 text-2xl font-black text-gray-900">{products.length} phiên bản</div>
          <div className="mt-1.5 text-xs text-gray-500">
            Đang bán: {activeProducts} · Tổng tồn: {totalStock} máy
          </div>
        </div>

        <div className="rounded-2xl border border-gray-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-gray-400">
              Đơn hàng hệ thống
            </span>
            <div className="h-9 w-9 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
              <FileText className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3 text-2xl font-black text-gray-900">{orders.length} đơn</div>
          <div className="mt-1.5 text-xs text-amber-600 font-semibold">
            {pendingOrders} đơn đang chờ duyệt
          </div>
        </div>
      </div>

      {/* Quick Access Modules */}
      <div>
        <h2 className="text-sm font-black uppercase tracking-wider text-gray-500 mb-3">
          Phân hệ chức năng trong hệ thống
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {modules.map((mod) => {
            const Icon = mod.icon;
            return (
              <Link
                key={mod.href}
                href={mod.href}
                className="group rounded-2xl border border-gray-200 bg-white p-5 hover:border-purple-300 hover:shadow-md transition-all no-underline flex flex-col justify-between gap-4"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-start gap-3.5">
                    <div className={`h-11 w-11 rounded-xl border flex items-center justify-center shrink-0 ${mod.color}`}>
                      <Icon className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="text-base font-bold text-gray-900 group-hover:text-purple-700 transition-colors">
                        {mod.title}
                      </h3>
                      <p className="text-xs text-gray-500 mt-1 leading-relaxed">
                        {mod.desc}
                      </p>
                    </div>
                  </div>
                  <span className={`shrink-0 rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${mod.color}`}>
                    {mod.badge}
                  </span>
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-gray-100 text-xs font-bold text-purple-600">
                  <span>Truy cập phân hệ</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </div>
              </Link>
            );
          })}
        </div>
      </div>

      {/* Recent Users Summary */}
      <div className="rounded-2xl border border-gray-200 bg-white overflow-hidden">
        <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
          <div>
            <h2 className="text-sm font-black text-gray-900">
              Danh sách tài khoản hệ thống
            </h2>
            <p className="text-xs text-gray-500">
              Hiển thị nhanh trạng thái phân quyền các tài khoản hiện có
            </p>
          </div>
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-gray-600 hover:text-gray-900 no-underline"
            >
              <Store className="w-3.5 h-3.5" />
              <span>Xem Storefront</span>
            </Link>
            <Link
              href="/admin/users"
              className="inline-flex items-center gap-1 text-xs font-bold text-purple-600 hover:text-purple-700 no-underline"
            >
              <span>Quản lý chi tiết</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-gray-50 text-gray-500 uppercase font-bold border-b border-gray-100">
              <tr>
                <th className="px-5 py-3">Tài khoản</th>
                <th className="px-5 py-3">Họ tên</th>
                <th className="px-5 py-3">Email</th>
                <th className="px-5 py-3">Vai trò</th>
                <th className="px-5 py-3">Trạng thái</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {users.slice(0, 6).map((u) => (
                <tr key={u.mataikhoan} className="hover:bg-gray-50/70">
                  <td className="px-5 py-3 font-bold text-gray-900">{u.tendangnhap}</td>
                  <td className="px-5 py-3 text-gray-700">{u.hoten}</td>
                  <td className="px-5 py-3 text-gray-500">{u.email}</td>
                  <td className="px-5 py-3">
                    <span
                      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                        u.role === 'ADMIN'
                          ? 'bg-purple-50 text-purple-700 border border-purple-200'
                          : u.role === 'NHAN_VIEN'
                            ? 'bg-blue-50 text-blue-700 border border-blue-200'
                            : 'bg-gray-100 text-gray-700'
                      }`}
                    >
                      {u.role}
                    </span>
                  </td>
                  <td className="px-5 py-3">
                    <span
                      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                        u.trangthai === 'KHOA'
                          ? 'bg-rose-50 text-rose-700 border border-rose-200'
                          : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                      }`}
                    >
                      {u.trangthai === 'KHOA' ? 'Đã khóa' : 'Hoạt động'}
                    </span>
                  </td>
                </tr>
              ))}
              {users.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-5 py-8 text-center text-gray-400">
                    Chưa có dữ liệu tài khoản.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
