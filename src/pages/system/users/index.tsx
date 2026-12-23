import { useCallback, useEffect, useMemo, useState } from "react";
import { Container } from "@adminui-dev/antd-layout";
import {
  App,
  Button,
  Form,
  Input,
  Modal,
  Popconfirm,
  Select,
  Space,
  Switch,
  Table,
  Tag,
} from "antd";
import type { ColumnsType } from "antd/es/table";
import { DeleteOutlined, EditOutlined, PlusOutlined, ReloadOutlined, SearchOutlined } from "@ant-design/icons";
import { useIntl } from "react-intl";
import { PageHeader } from "@/components/PageHeader";
import { useAuth } from "@/auth/AuthContext";
import { apiRequest, ApiError } from "@/utils/apiClient";

interface UserItem {
  id: number;
  username: string;
  realName: string;
  email: string;
  department: string;
  roleId: number;
  roleCode: string;
  roleNameZh: string;
  roleNameEn: string;
  isSuperAdmin: boolean;
  enabled: boolean;
  lastLogin: string | null;
  createdAt: string;
}

interface RoleOption {
  id: number;
  code: string;
  nameZh: string;
  nameEn: string;
}

const DEPARTMENT_LABELS: Record<string, { zh: string; en: string }> = {
  Engineering: { zh: "研发中心", en: "Engineering" },
  "East China Ops": { zh: "华东运营部", en: "East China Ops" },
  Finance: { zh: "财务结算部", en: "Finance" },
  Marketing: { zh: "市场推广部", en: "Marketing" },
};

export default function SystemUsersPage() {
  const { message } = App.useApp();
  const intl = useIntl();
  const isZh = intl.locale.startsWith("zh");
  const { user: currentUser, refreshMe } = useAuth();
  const [rows, setRows] = useState<UserItem[]>([]);
  const [roles, setRoles] = useState<RoleOption[]>([]);
  const [loading, setLoading] = useState(false);
  const [deptFilter, setDeptFilter] = useState<string>("all");
  const [keyword, setKeyword] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<UserItem | null>(null);
  const [saving, setSaving] = useState(false);
  const [form] = Form.useForm();

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [usersRes, rolesRes] = await Promise.all([
        apiRequest<{ items: UserItem[] }>("/api/users"),
        apiRequest<{ items: RoleOption[] }>("/api/roles"),
      ]);
      setRows(usersRes.items);
      setRoles(rolesRes.items);
    } catch (err) {
      message.error(err instanceof ApiError ? err.message : isZh ? "加载用户数据失败" : "Failed to load users");
    } finally {
      setLoading(false);
    }
  }, [isZh, message]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const filtered = useMemo(() => {
    return rows.filter((u) => {
      if (deptFilter !== "all" && u.department !== deptFilter) return false;
      if (keyword.trim()) {
        const q = keyword.trim().toLowerCase();
        return (
          u.username.toLowerCase().includes(q) ||
          u.realName.toLowerCase().includes(q) ||
          u.email.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [rows, deptFilter, keyword]);

  const toggleUser = async (id: number, enabled: boolean) => {
    try {
      await apiRequest(`/api/users/${id}/status`, {
        method: "PATCH",
        body: JSON.stringify({ enabled }),
      });
      setRows((prev) => prev.map((u) => (u.id === id ? { ...u, enabled } : u)));
      message.success(intl.formatMessage({ id: "global.save" }));
    } catch (err) {
      message.error(err instanceof ApiError ? err.message : isZh ? "状态更新失败" : "Status update failed");
    }
  };

  const openAddModal = () => {
    setEditingUser(null);
    const defaultRole = roles.find((r) => r.code === "user") || roles[0];
    form.resetFields();
    form.setFieldsValue({
      department: "Engineering",
      roleId: defaultRole?.id,
      enabled: true,
    });
    setModalOpen(true);
  };

  const openEditModal = (record: UserItem) => {
    setEditingUser(record);
    form.resetFields();
    form.setFieldsValue({
      username: record.username,
      realName: record.realName,
      email: record.email,
      department: record.department,
      roleId: record.roleId,
      enabled: record.enabled,
      password: "",
    });
    setModalOpen(true);
  };

  const handleSubmit = async () => {
    const values = await form.validateFields();
    setSaving(true);
    try {
      if (editingUser) {
        const res = await apiRequest<{ item: UserItem }>(`/api/users/${editingUser.id}`, {
          method: "PUT",
          body: JSON.stringify({
            realName: values.realName,
            email: values.email || "",
            department: values.department,
            roleId: values.roleId,
            enabled: editingUser.enabled,
            password: values.password || undefined,
          }),
        });
        setRows((prev) => prev.map((u) => (u.id === editingUser.id ? res.item : u)));
        if (currentUser && editingUser.id === currentUser.id) {
          await refreshMe();
        }
      } else {
        const res = await apiRequest<{ item: UserItem }>("/api/users", {
          method: "POST",
          body: JSON.stringify({
            username: values.username,
            password: values.password,
            realName: values.realName,
            email: values.email || "",
            department: values.department,
            roleId: values.roleId,
            enabled: true,
          }),
        });
        setRows((prev) => [res.item, ...prev]);
      }
      setModalOpen(false);
      form.resetFields();
      message.success(intl.formatMessage({ id: "global.save" }));
    } catch (err) {
      message.error(err instanceof ApiError ? err.message : isZh ? "保存失败" : "Save failed");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: number) => {
    try {
      await apiRequest(`/api/users/${id}`, { method: "DELETE" });
      setRows((prev) => prev.filter((u) => u.id !== id));
      message.success(intl.formatMessage({ id: "global.delete" }));
    } catch (err) {
      message.error(err instanceof ApiError ? err.message : isZh ? "删除失败" : "Delete failed");
    }
  };

  const columns: ColumnsType<UserItem> = [
    {
      title: intl.formatMessage({ id: "users.col.username" }),
      dataIndex: "username",
      width: 130,
      render: (v: string) => <span className="font-mono-num">{v}</span>,
    },
    {
      title: intl.formatMessage({ id: "users.col.realName" }),
      dataIndex: "realName",
      width: 130,
    },
    {
      title: intl.formatMessage({ id: "users.col.department" }),
      dataIndex: "department",
      width: 140,
      render: (dept: string) => {
        const mapped = DEPARTMENT_LABELS[dept];
        return mapped ? (isZh ? mapped.zh : mapped.en) : dept;
      },
    },
    {
      title: intl.formatMessage({ id: "users.col.role" }),
      key: "role",
      width: 140,
      render: (_, r) => (
        <Tag color={r.roleCode === "super_admin" ? "red" : r.roleCode === "user" ? "blue" : "purple"}>
          {isZh ? r.roleNameZh : r.roleNameEn}
        </Tag>
      ),
    },
    {
      title: intl.formatMessage({ id: "users.col.email" }),
      dataIndex: "email",
      render: (v: string) => v || "—",
    },
    {
      title: intl.formatMessage({ id: "users.col.lastLogin" }),
      dataIndex: "lastLogin",
      width: 170,
      render: (v: string | null) => <span className="tabular-nums text-xs">{v || "—"}</span>,
    },
    {
      title: intl.formatMessage({ id: "global.status" }),
      dataIndex: "enabled",
      width: 120,
      render: (enabled: boolean, r) => (
        <Space size={8}>
          <Switch
            checked={enabled}
            size="small"
            disabled={currentUser?.id === r.id}
            onChange={(checked) => toggleUser(r.id, checked)}
          />
          <span style={{ fontSize: "12px" }}>
            {intl.formatMessage({ id: enabled ? "users.status.enabled" : "users.status.disabled" })}
          </span>
        </Space>
      ),
    },
    {
      title: intl.formatMessage({ id: "global.actions" }),
      key: "actions",
      width: 130,
      render: (_, r) => (
        <Space size={4}>
          <Button
            type="text"
            size="small"
            icon={<EditOutlined />}
            onClick={() => openEditModal(r)}
          />
          {currentUser?.id !== r.id ? (
            <Popconfirm
              title={intl.formatMessage({ id: "global.confirmDelete" })}
              onConfirm={() => handleDelete(r.id)}
            >
              <Button type="text" size="small" danger icon={<DeleteOutlined />} />
            </Popconfirm>
          ) : null}
        </Space>
      ),
    },
  ];

  return (
    <Container mode="box">
      <PageHeader
        title={intl.formatMessage({ id: "users.title" })}
        subtitle={intl.formatMessage({ id: "users.subtitle" })}
        extra={
          <Space>
            <Button icon={<ReloadOutlined />} onClick={loadData} loading={loading}>
              {intl.formatMessage({ id: "global.refresh" })}
            </Button>
            <Button type="primary" icon={<PlusOutlined />} onClick={openAddModal}>
              {intl.formatMessage({ id: "users.add" })}
            </Button>
          </Space>
        }
      />

      <Space wrap style={{ width: "100%", justifyContent: "space-between", marginBottom: "16px" }}>
        <Select
          value={deptFilter}
          onChange={setDeptFilter}
          style={{ width: "190px" }}
          options={[
            {
              label: `${intl.formatMessage({ id: "users.col.department" })}: ${intl.formatMessage({ id: "global.all" })}`,
              value: "all",
            },
            { label: isZh ? "研发中心" : "Engineering", value: "Engineering" },
            { label: isZh ? "华东运营部" : "East China Ops", value: "East China Ops" },
            { label: isZh ? "财务结算部" : "Finance", value: "Finance" },
            { label: isZh ? "市场推广部" : "Marketing", value: "Marketing" },
          ]}
        />
        <Input
          allowClear
          prefix={<SearchOutlined />}
          placeholder={intl.formatMessage({ id: "global.search" })}
          value={keyword}
          onChange={(e) => setKeyword(e.target.value)}
          style={{ width: "260px" }}
        />
      </Space>

      <Table<UserItem>
        rowKey="id"
        size="middle"
        loading={loading}
        columns={columns}
        dataSource={filtered}
        scroll={{ x: 1020 }}
        pagination={{ pageSize: 8 }}
      />

      <Modal
        open={modalOpen}
        title={editingUser ? intl.formatMessage({ id: "global.edit" }) : intl.formatMessage({ id: "users.add" })}
        onCancel={() => setModalOpen(false)}
        onOk={handleSubmit}
        confirmLoading={saving}
      >
        <Form form={form} layout="vertical">
          <Form.Item
            name="username"
            label={intl.formatMessage({ id: "users.col.username" })}
            rules={[
              { required: !editingUser },
              {
                pattern: /^[a-zA-Z0-9_.-]{3,32}$/,
                message: isZh ? "3-32 位字母、数字或 _.-" : "3-32 chars (letters, digits, _, ., -)",
              },
            ]}
          >
            <Input disabled={Boolean(editingUser)} />
          </Form.Item>
          <Form.Item
            name="password"
            label={
              editingUser
                ? isZh
                  ? "重置密码（留空则不修改）"
                  : "New Password (leave blank to keep)"
                : intl.formatMessage({ id: "login.password" })
            }
            rules={[
              { required: !editingUser, message: isZh ? "请输入密码" : "Password is required" },
              { min: 6, message: isZh ? "至少 6 位字符" : "Min 6 characters" },
            ]}
          >
            <Input.Password />
          </Form.Item>
          <Form.Item
            name="realName"
            label={intl.formatMessage({ id: "users.col.realName" })}
            rules={[{ required: true }]}
          >
            <Input />
          </Form.Item>
          <Form.Item
            name="email"
            label={intl.formatMessage({ id: "users.col.email" })}
            rules={[{ type: "email" }]}
          >
            <Input />
          </Form.Item>
          <Form.Item
            name="department"
            label={intl.formatMessage({ id: "users.col.department" })}
            rules={[{ required: true }]}
          >
            <Select
              options={[
                { label: isZh ? "研发中心" : "Engineering", value: "Engineering" },
                { label: isZh ? "华东运营部" : "East China Ops", value: "East China Ops" },
                { label: isZh ? "财务结算部" : "Finance", value: "Finance" },
                { label: isZh ? "市场推广部" : "Marketing", value: "Marketing" },
              ]}
            />
          </Form.Item>
          <Form.Item
            name="roleId"
            label={intl.formatMessage({ id: "users.col.role" })}
            rules={[{ required: true }]}
          >
            <Select
              disabled={editingUser?.id === currentUser?.id}
              options={roles.map((r) => ({
                label: isZh ? r.nameZh : r.nameEn,
                value: r.id,
              }))}
            />
          </Form.Item>
        </Form>
      </Modal>
    </Container>
  );
}
