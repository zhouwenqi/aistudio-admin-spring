import { useCallback, useEffect, useMemo, useState } from "react";
import { Container } from "@adminui-dev/antd-layout";
import {
  App,
  Button,
  Card,
  Col,
  Form,
  Input,
  Listy,
  Modal,
  Popconfirm,
  Row,
  Space,
  Tag,
  Tree,
  theme,
} from "antd";
import type { TreeDataNode } from "antd";
import { DeleteOutlined, PlusOutlined, ReloadOutlined } from "@ant-design/icons";
import { useIntl } from "react-intl";
import { PageHeader } from "@/components/PageHeader";
import { useAuth } from "@/auth/AuthContext";
import { apiRequest, ApiError } from "@/utils/apiClient";

interface PermissionItem {
  id: number;
  code: string;
  parentCode: string | null;
  nameZh: string;
  nameEn: string;
  routePath: string;
  sortOrder: number;
}

interface RoleRecord {
  id: number;
  code: string;
  nameZh: string;
  nameEn: string;
  descZh: string;
  descEn: string;
  isSystem: boolean;
  memberCount: number;
  permissions: string[];
}

export default function SystemRolesPage() {
  const { message } = App.useApp();
  const intl = useIntl();
  const isZh = intl.locale.startsWith("zh");
  const { token } = theme.useToken();
  const { user: currentUser, refreshMe } = useAuth();
  const [roles, setRoles] = useState<RoleRecord[]>([]);
  const [permissionsList, setPermissionsList] = useState<PermissionItem[]>([]);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);
  const [savingPerms, setSavingPerms] = useState(false);
  const [creating, setCreating] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [form] = Form.useForm();

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [permsRes, rolesRes] = await Promise.all([
        apiRequest<{ items: PermissionItem[] }>("/api/permissions"),
        apiRequest<{ items: RoleRecord[] }>("/api/roles"),
      ]);
      setPermissionsList(permsRes.items);
      setRoles(rolesRes.items);
      setSelectedId((prev) => {
        if (prev && rolesRes.items.some((r) => r.id === prev)) return prev;
        return rolesRes.items[0]?.id ?? null;
      });
    } catch (err) {
      message.error(err instanceof ApiError ? err.message : isZh ? "加载角色权限失败" : "Failed to load roles");
    } finally {
      setLoading(false);
    }
  }, [isZh, message]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const activeRole = useMemo(
    () => roles.find((r) => r.id === selectedId) || roles[0] || null,
    [roles, selectedId]
  );

  const validLeafCodes = useMemo(
    () => new Set(permissionsList.map((p) => p.code)),
    [permissionsList]
  );

  const permissionTree: TreeDataNode[] = useMemo(() => {
    const roots: TreeDataNode[] = [];
    const groups = new Map<string, TreeDataNode[]>();
    const groupOrder: string[] = [];

    for (const item of permissionsList) {
      const title = isZh ? item.nameZh : item.nameEn;
      if (!item.parentCode) {
        roots.push({ key: item.code, title });
      } else {
        if (!groups.has(item.parentCode)) {
          groups.set(item.parentCode, []);
          groupOrder.push(item.parentCode);
        }
        groups.get(item.parentCode)!.push({
          key: item.code,
          title,
        });
      }
    }

    const groupTitles: Record<string, string> = {
      console: intl.formatMessage({ id: "menu.console" }),
      sales: intl.formatMessage({ id: "menu.sales" }),
      system: intl.formatMessage({ id: "menu.system" }),
    };

    for (const parentKey of groupOrder) {
      roots.push({
        key: `group:${parentKey}`,
        title: groupTitles[parentKey] || parentKey,
        children: groups.get(parentKey),
      });
    }

    return roots;
  }, [permissionsList, intl, isZh]);

  const handleCheck = (checked: React.Key[] | { checked: React.Key[]; halfChecked: React.Key[] }) => {
    if (!activeRole) return;
    const keys = (Array.isArray(checked) ? checked : checked.checked)
      .map(String)
      .filter((k) => validLeafCodes.has(k));

    setRoles((prev) =>
      prev.map((r) => (r.id === activeRole.id ? { ...r, permissions: keys } : r))
    );
  };

  const handleSavePermissions = async () => {
    if (!activeRole) return;
    setSavingPerms(true);
    try {
      const res = await apiRequest<{ item: RoleRecord }>(`/api/roles/${activeRole.id}/permissions`, {
        method: "PUT",
        body: JSON.stringify({ permissions: activeRole.permissions }),
      });
      setRoles((prev) => prev.map((r) => (r.id === activeRole.id ? res.item : r)));
      if (currentUser && currentUser.roleId === activeRole.id) {
        await refreshMe();
      }
      message.success(intl.formatMessage({ id: "roles.saveSuccess" }));
    } catch (err) {
      message.error(err instanceof ApiError ? err.message : isZh ? "权限保存失败" : "Failed to save permissions");
    } finally {
      setSavingPerms(false);
    }
  };

  const handleAddRole = async () => {
    const values = await form.validateFields();
    setCreating(true);
    try {
      const res = await apiRequest<{ item: RoleRecord }>("/api/roles", {
        method: "POST",
        body: JSON.stringify({
          nameZh: values.name,
          nameEn: values.nameEn || values.name,
          descZh: values.desc,
          descEn: values.desc,
          permissions: ["welcome"],
        }),
      });
      setRoles((prev) => [...prev, res.item]);
      setSelectedId(res.item.id);
      setModalOpen(false);
      form.resetFields();
      message.success(intl.formatMessage({ id: "global.save" }));
    } catch (err) {
      message.error(err instanceof ApiError ? err.message : isZh ? "创建角色失败" : "Failed to create role");
    } finally {
      setCreating(false);
    }
  };

  const handleDeleteRole = async (roleId: number) => {
    try {
      await apiRequest(`/api/roles/${roleId}`, { method: "DELETE" });
      setRoles((prev) => prev.filter((r) => r.id !== roleId));
      if (selectedId === roleId) {
        setSelectedId(null);
      }
      message.success(intl.formatMessage({ id: "global.delete" }));
    } catch (err) {
      message.error(err instanceof ApiError ? err.message : isZh ? "删除角色失败" : "Failed to delete role");
    }
  };

  return (
    <Container mode="box">
      <PageHeader
        title={intl.formatMessage({ id: "roles.title" })}
        subtitle={intl.formatMessage({ id: "roles.subtitle" })}
        extra={
          <Space>
            <Button icon={<ReloadOutlined />} onClick={loadData} loading={loading}>
              {intl.formatMessage({ id: "global.refresh" })}
            </Button>
            <Button type="primary" icon={<PlusOutlined />} onClick={() => setModalOpen(true)}>
              {intl.formatMessage({ id: "roles.add" })}
            </Button>
          </Space>
        }
      />

      <Row gutter={[16, 16]}>
        <Col xs={24} lg={10}>
          <Card size="small" loading={loading}>
            <Listy
              items={roles}
              rowKey="id"
              rowHoverable={false}
              itemRender={(item) => {
                const isSelected = item.id === activeRole?.id;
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
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "4px" }}>
                      <Space size={6}>
                        <span style={{ fontWeight: 600 }}>{isZh ? item.nameZh : item.nameEn}</span>
                        {item.isSystem ? (
                          <Tag color={item.code === "super_admin" ? "red" : "blue"} style={{ marginInlineEnd: 0 }}>
                            {isZh ? "内置" : "Built-in"}
                          </Tag>
                        ) : null}
                      </Space>
                      <Space size={8}>
                        <span className="tabular-nums text-xs" style={{ opacity: 0.65 }}>
                          {item.memberCount} {isZh ? "人" : "members"}
                        </span>
                        {!item.isSystem && item.memberCount === 0 ? (
                          <Popconfirm
                            title={intl.formatMessage({ id: "global.confirmDelete" })}
                            onConfirm={(e) => {
                              e?.stopPropagation();
                              handleDeleteRole(item.id);
                            }}
                          >
                            <Button
                              type="text"
                              size="small"
                              danger
                              icon={<DeleteOutlined />}
                              onClick={(e) => e.stopPropagation()}
                            />
                          </Popconfirm>
                        ) : null}
                      </Space>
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
            loading={loading}
            title={
              activeRole
                ? `${intl.formatMessage({ id: "roles.permissions" })} · ${
                    isZh ? activeRole.nameZh : activeRole.nameEn
                  }`
                : intl.formatMessage({ id: "roles.permissions" })
            }
            extra={
              <Button
                type="primary"
                size="small"
                loading={savingPerms}
                disabled={!activeRole}
                onClick={handleSavePermissions}
              >
                {intl.formatMessage({ id: "roles.savePermissions" })}
              </Button>
            }
          >
            {activeRole ? (
              <Tree
                checkable
                defaultExpandAll
                checkedKeys={activeRole.permissions}
                onCheck={handleCheck}
                treeData={permissionTree}
              />
            ) : null}
          </Card>
        </Col>
      </Row>

      <Modal
        open={modalOpen}
        title={intl.formatMessage({ id: "roles.add" })}
        onCancel={() => setModalOpen(false)}
        onOk={handleAddRole}
        confirmLoading={creating}
      >
        <Form form={form} layout="vertical">
          <Form.Item name="name" label={isZh ? "角色名称（中文）" : "Role Name (ZH)"} rules={[{ required: true }]}>
            <Input />
          </Form.Item>
          <Form.Item name="nameEn" label={isZh ? "角色英文名" : "Role Name (EN)"}>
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
