import { useMemo, useState } from "react";
import { Container } from "@adminui-dev/antd-layout";
import { Button, Form, Input, Modal, Select, Space, Switch, Table, Tag, message } from "antd";
import type { ColumnsType } from "antd/es/table";
import { PlusOutlined, SearchOutlined } from "@ant-design/icons";
import { useIntl } from "react-intl";
import { PageHeader } from "@/components/PageHeader";

interface AdminUser {
  id: string;
  username: string;
  realNameZh: string;
  realNameEn: string;
  departmentZh: string;
  departmentEn: string;
  roleZh: string;
  roleEn: string;
  email: string;
  lastLogin: string;
  enabled: boolean;
}

const INITIAL_USERS: AdminUser[] = [
  {
    id: "U-1001",
    username: "zhouwenqi",
    realNameZh: "周文琦",
    realNameEn: "Wenqi Zhou",
    departmentZh: "研发中心",
    departmentEn: "Engineering",
    roleZh: "超级管理员",
    roleEn: "Super Admin",
    email: "zhouwenqi@admin-spring.dev",
    lastLogin: "2026-12-02 14:20:11",
    enabled: true,
  },
  {
    id: "U-1002",
    username: "liwei",
    realNameZh: "李伟",
    realNameEn: "Wei Li",
    departmentZh: "华东运营部",
    departmentEn: "East China Ops",
    roleZh: "运营主管",
    roleEn: "Operations Lead",
    email: "liwei@admin-spring.dev",
    lastLogin: "2026-12-02 11:12:44",
    enabled: true,
  },
  {
    id: "U-1003",
    username: "chenjing",
    realNameZh: "陈静",
    realNameEn: "Jing Chen",
    departmentZh: "财务结算部",
    departmentEn: "Finance",
    roleZh: "财务审计",
    roleEn: "Finance Auditor",
    email: "chenjing@admin-spring.dev",
    lastLogin: "2026-12-01 18:05:30",
    enabled: true,
  },
  {
    id: "U-1004",
    username: "wanghao",
    realNameZh: "王浩",
    realNameEn: "Hao Wang",
    departmentZh: "市场推广部",
    departmentEn: "Marketing",
    roleZh: "投放专员",
    roleEn: "Campaign Specialist",
    email: "wanghao@admin-spring.dev",
    lastLogin: "2026-11-28 09:42:17",
    enabled: false,
  },
];

export default function SystemUsersPage() {
  const intl = useIntl();
  const isZh = intl.locale.startsWith("zh");
  const [rows, setRows] = useState<AdminUser[]>(INITIAL_USERS);
  const [deptFilter, setDeptFilter] = useState<string>("all");
  const [keyword, setKeyword] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [form] = Form.useForm();

  const filtered = useMemo(() => {
    return rows.filter((u) => {
      if (deptFilter !== "all" && u.departmentEn !== deptFilter) return false;
      if (keyword.trim()) {
        const q = keyword.trim().toLowerCase();
        const realName = (isZh ? u.realNameZh : u.realNameEn).toLowerCase();
        return (
          u.username.toLowerCase().includes(q) ||
          realName.includes(q) ||
          u.email.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [rows, deptFilter, keyword, isZh]);

  const toggleUser = (id: string, enabled: boolean) => {
    setRows((prev) => prev.map((u) => (u.id === id ? { ...u, enabled } : u)));
  };

  const handleAdd = async () => {
    const values = await form.validateFields();
    const created: AdminUser = {
      id: `U-${1005 + rows.length}`,
      username: values.username,
      realNameZh: values.realName,
      realNameEn: values.realName,
      departmentZh: values.department,
      departmentEn: values.department,
      roleZh: values.role,
      roleEn: values.role,
      email: values.email,
      lastLogin: "—",
      enabled: true,
    };
    setRows((prev) => [created, ...prev]);
    setModalOpen(false);
    form.resetFields();
    message.success(intl.formatMessage({ id: "global.save" }));
  };

  const columns: ColumnsType<AdminUser> = [
    {
      title: intl.formatMessage({ id: "users.col.username" }),
      dataIndex: "username",
      width: 130,
      render: (v: string) => <span className="font-mono-num">{v}</span>,
    },
    {
      title: intl.formatMessage({ id: "users.col.realName" }),
      key: "realName",
      width: 130,
      render: (_, r) => (isZh ? r.realNameZh : r.realNameEn),
    },
    {
      title: intl.formatMessage({ id: "users.col.department" }),
      key: "dept",
      width: 150,
      render: (_, r) => (isZh ? r.departmentZh : r.departmentEn),
    },
    {
      title: intl.formatMessage({ id: "users.col.role" }),
      key: "role",
      width: 150,
      render: (_, r) => <Tag color="red">{isZh ? r.roleZh : r.roleEn}</Tag>,
    },
    {
      title: intl.formatMessage({ id: "users.col.email" }),
      dataIndex: "email",
    },
    {
      title: intl.formatMessage({ id: "users.col.lastLogin" }),
      dataIndex: "lastLogin",
      width: 170,
      render: (v: string) => <span className="tabular-nums text-xs">{v}</span>,
    },
    {
      title: intl.formatMessage({ id: "global.status" }),
      dataIndex: "enabled",
      width: 130,
      render: (enabled: boolean, r) => (
        <Space size={8}>
          <Switch checked={enabled} size="small" onChange={(checked) => toggleUser(r.id, checked)} />
          <span style={{ fontSize: "12px" }}>
            {intl.formatMessage({ id: enabled ? "users.status.enabled" : "users.status.disabled" })}
          </span>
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
          <Button type="primary" icon={<PlusOutlined />} onClick={() => setModalOpen(true)}>
            {intl.formatMessage({ id: "users.add" })}
          </Button>
        }
      />

      <Space wrap style={{ width: "100%", justifyContent: "space-between", marginBottom: "16px" }}>
        <Select
          value={deptFilter}
          onChange={setDeptFilter}
          style={{ width: "190px" }}
          options={[
            { label: `${intl.formatMessage({ id: "users.col.department" })}: ${intl.formatMessage({ id: "global.all" })}`, value: "all" },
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

      <Table<AdminUser>
        rowKey="id"
        size="middle"
        columns={columns}
        dataSource={filtered}
        scroll={{ x: 960 }}
        pagination={{ pageSize: 8 }}
      />

      <Modal
        open={modalOpen}
        title={intl.formatMessage({ id: "users.add" })}
        onCancel={() => setModalOpen(false)}
        onOk={handleAdd}
      >
        <Form
          form={form}
          layout="vertical"
          initialValues={{ department: "Engineering", role: "Operations Lead" }}
        >
          <Form.Item name="username" label={intl.formatMessage({ id: "users.col.username" })} rules={[{ required: true }]}>
            <Input />
          </Form.Item>
          <Form.Item name="realName" label={intl.formatMessage({ id: "users.col.realName" })} rules={[{ required: true }]}>
            <Input />
          </Form.Item>
          <Form.Item name="email" label={intl.formatMessage({ id: "users.col.email" })} rules={[{ required: true, type: "email" }]}>
            <Input />
          </Form.Item>
          <Form.Item name="department" label={intl.formatMessage({ id: "users.col.department" })} rules={[{ required: true }]}>
            <Select
              options={[
                { label: isZh ? "研发中心" : "Engineering", value: "Engineering" },
                { label: isZh ? "华东运营部" : "East China Ops", value: "East China Ops" },
                { label: isZh ? "财务结算部" : "Finance", value: "Finance" },
                { label: isZh ? "市场推广部" : "Marketing", value: "Marketing" },
              ]}
            />
          </Form.Item>
          <Form.Item name="role" label={intl.formatMessage({ id: "users.col.role" })} rules={[{ required: true }]}>
            <Select
              options={[
                { label: isZh ? "超级管理员" : "Super Admin", value: "Super Admin" },
                { label: isZh ? "运营主管" : "Operations Lead", value: "Operations Lead" },
                { label: isZh ? "财务审计" : "Finance Auditor", value: "Finance Auditor" },
              ]}
            />
          </Form.Item>
        </Form>
      </Modal>
    </Container>
  );
}
