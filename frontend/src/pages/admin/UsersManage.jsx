import React, { useState, useEffect } from 'react';
import axios from 'axios';

export default function UsersManage() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const res = await axios.get('http://127.0.0.1:8000/admin/users');
        setUsers(res.data);
      } catch (error) {
        console.error("Lỗi lấy danh sách user:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchUsers();
  }, []);

  return (
    <div>
      <h2 className="text-2xl font-bold text-gray-800 mb-6">Quản lý Người dùng</h2>
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-gray-500">Đang tải dữ liệu...</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-gray-50 text-gray-600 text-sm uppercase tracking-wider">
                  <th className="p-4 font-semibold border-b">ID</th>
                  <th className="p-4 font-semibold border-b">Tài khoản</th>
                  <th className="p-4 font-semibold border-b">Email</th>
                  <th className="p-4 font-semibold border-b">Địa chỉ ví (MetaMask)</th>
                  <th className="p-4 font-semibold border-b">Vai trò</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {users.map(user => (
                  <tr key={user.id} className="hover:bg-gray-50">
                    <td className="p-4 text-gray-500">#{user.id}</td>
                    <td className="p-4 font-bold text-gray-800">{user.username}</td>
                    <td className="p-4 text-gray-600">{user.email}</td>
                    <td className="p-4">
                      {user.wallet_address ? (
                        <span className="font-mono text-sm text-blue-600 bg-blue-50 px-2 py-1 rounded">
                          {user.wallet_address.substring(0,6)}...{user.wallet_address.substring(38)}
                        </span>
                      ) : (
                        <span className="text-gray-400 text-sm italic">Chưa liên kết</span>
                      )}
                    </td>
                    <td className="p-4">
                      <span className={`px-3 py-1 rounded-full text-xs font-bold ${user.role === 'admin' ? 'bg-purple-100 text-purple-700' : 'bg-gray-100 text-gray-700'}`}>
                        {user.role.toUpperCase()}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}