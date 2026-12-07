import { useMemo, useState } from "react";
import { Container } from "@adminui-dev/antd-layout";
import { Button, Card, Col, Form, Input, Listy, Modal, Row, Tree, message, theme } from "antd";
import type { TreeDataNode } from "antd";
import { PlusOutlined } from "@ant-design/icons";
import { useIntl } from "react-intl";
import { PageHeader } from "@/components/PageHeader";

interface RoleRecord {
  id: string;
  nameZh: string;
  nameEn: string;
  descZh: string;
  descEn: string;
  memberCount: number;
  permissions: string[];
}

const INITIAL_ROLES: RoleRecord[] = [
  {
    id: "role-super",
    nameZh: "超级管理员",
    nameEn: "Super Admin",
    descZh: "拥有全平台控制台、销售业务与系统设置的读写权限",
    descEn: "Full administrative access across Console, Sales, and System modules",
    memberCount: 2,
    permissions: [
      "welcome",
      "console:messages",
      "console:logs",
      "console:sms",
      "console:orders",
      "console:payments",
      "sales:products",
      "sales:campaigns",
      "sales:ads",
      "system:advanced",
      "system:users",
      "system:roles",
      "system:departments",
    ],
  },
  {
    id: "role-ops",
    nameZh: "运营主管",
    nameEn: "Operations Lead",
    descZh: "负责日常订单履约、消息通知、商品与营销活动运营",
    descEn: "Manages order fulfillment, messages, products, and marketing campaigns",
    memberCount: 8,
    permissions: [
      "welcome",
      "console:messages",
      "console:orders",
      "sales:products",
      "sales:campaigns",
      "sales:ads",
    ],
  },
  {
    id: "role-finance",
    nameZh: "财务审计",
    nameEn: "Finance Auditor",
    descZh: "负责订单对账、支付结算报表查阅与日志审计",
    descEn: "Reviews order reconciliation, payment reports, and audit logs",
    memberCount: 4,
    permissions: ["welcome", "console:logs", "console:orders", "console:payments"],
  },
];

export default function SystemRolesPage() {
  const intl = useIntl();
  const isZh = intl.locale.startsWith("zh");
  const { token } = theme.useToken();
  const [roles, setRoles] = useState<RoleRecord[]>(INITIAL_ROLES);
  const [selectedId, setSelectedId] = useState<string>("role-super");
  const [modalOpen, setModalOpen] = useState(false);
  const [form] = Form.useForm();

  const activeRole = roles.find((r) => r.id === selectedId) || roles[0];

  const permissionTree: TreeDataNode[] = useMemo(
    () => [
      { key: "welcome", title: intl.formatMessage({ id: "menu.welcome" }) },
      {
        key: "console",
        title: intl.formatMessage({ id: "menu.console" }),
        children: [
          { key: "console:messages", title: intl.formatMessage({ id: "menu.console.messages" }) },
          { key: "console:logs", title: intl.formatMessage({ id: "menu.console.logs" }) },
          { key: "console:sms", title: intl.formatMessage({ id: "menu.console.sms" }) },
          { key: "console:orders", title: intl.formatMessage({ id: "menu.console.orders" }) },
          { key: "console:payments", title: intl.formatMessage({ id: "menu.console.payments" }) },
        ],
      },
      {
        key: "sales",
        title: intl.formatMessage({ id: "menu.sales" }),
        children: [
          { key: "sales:products", title: intl.formatMessage({ id: "menu.sales.products" }) },
          { key: "sales:campaigns", title: intl.formatMessage({ id: "menu.sales.campaigns" }) },
          { key: "sales:ads", title: intl.formatMessage({ id: "menu.sales.ads" }) },
        ],
      },
      {
        key: "system",
        title: intl.formatMessage({ id: "menu.system" }),
        children: [
          { key: "system:advanced", title: intl.formatMessage({ id: "menu.system.advanced" }) },
          { key: "system:users", title: intl.formatMessage({ id: "menu.system.users" }) },
          { key: "system:roles", title: intl.formatMessage({ id: "menu.system.roles" }) },
          { key: "system:departments", title: intl.formatMessage({ id: "menu.system.departments" }) },
        ],
      },
    ],
    [intl]
  );

  const handleCheck = (checked: React.Key[] | { checked: React.Key[]; halfChecked: React.Key[] }) => {
    const keys = Array.isArray(checked) ? checked : checked.checked;
    setRoles((prev) =>
      prev.map((r) => (r.id === activeRole.id ? { ...r, permissions: keys.map(String) } : r))
    );
  };

  const handleAddRole = async () => {
    const values = await form.validateFields();
    const id = `role-${Date.now()}`;
    const created: RoleRecord = {
      id,
      nameZh: values.name,
      nameEn: values.name,
      descZh: values.desc,
      descEn: values.desc,
      memberCount: 0,
      permissions: ["welcome"],
    };
    setRoles((prev) => [...prev, created]);
    setSelectedId(id);
    setModalOpen(false);
    form.resetFields();
    message.success(intl.formatMessage({ id: "global.save" }));
  };

  return (
    <Container mode="box">
      <PageHeader
        title={intl.formatMessage({ id: "roles.title" })}
        subtitle={intl.formatMessage({ id: "roles.subtitle" })}
        extra={
          <Button type="primary" icon={<PlusOutlined />} onClick={() => setModalOpen(true)}>
            {intl.formatMessage({ id: "roles.add" })}
          </Button>
        }
      />

      <Row gutter={[16, 16]}>
        <Col xs={24} lg={10}>
          <Card size="small">
            <Listy
              items={roles}
              rowKey="id"
              rowHoverable={false}
              itemRender={(item) => {
                const isSelected = item.id === activeRole.id;
                return (
                  <div
                    onClick={() => setSelectedId(item.id)}
                    style={{
                      cursor: "pointer",
                      padding: "12px",
                      borderRadius: "8px",
                      background: isSelected ? token.colorPrimaryBg : "transparent",
                      transition: "background 0.2s",
                    }}
                  >
                    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "4px" }}>
                      <span style={{ fontWeight: 600 }}>{isZh ? item.nameZh : item.nameEn}</span>
                      <span className="tabular-nums text-xs" style={{ opacity: 0.65 }}>
                        {item.memberCount} {isZh ? "人" : "members"}
                      </span>
                    </div>
                    <div style={{ fontSize: "12px", color: token.colorTextSecondary }}>
                      {isZh ? item.descZh : item.descEn}
                    </div>
                  </div>
                );
              }}
            />
          </Card>
        </Col>

        <Col xs={24} lg={14}>
          <Card
            size="small"
            title={`${intl.formatMessage({ id: "roles.permissions" })} · ${
              isZh ? activeRole.nameZh : activeRole.nameEn
            }`}
            extra={
              <Button
                type="primary"
                size="small"
                onClick={() => message.success(intl.formatMessage({ id: "roles.saveSuccess" }))}
              >
                {intl.formatMessage({ id: "roles.savePermissions" })}
              </Button>
            }
          >
            <Tree
              checkable
              defaultExpandAll
              checkedKeys={activeRole.permissions}
              onCheck={handleCheck}
              treeData={permissionTree}
            />
          </Card>
        </Col>
      </Row>

      <Modal
        open={modalOpen}
        title={intl.formatMessage({ id: "roles.add" })}
        onCancel={() => setModalOpen(false)}
        onOk={handleAddRole}
      >
        <Form form={form} layout="vertical">
          <Form.Item name="name" label={isZh ? "角色名称" : "Role Name"} rules={[{ required: true }]}>
            <Input />
          </Form.Item>
          <Form.Item name="desc" label={isZh ? "职责说明" : "Description"} rules={[{ required: true }]}>
            <Input.TextArea rows={3} />
          </Form.Item>
        </Form>
      </Modal>
    </Container>
  );
}
