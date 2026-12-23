import { useMemo, useState } from "react";
import { Container } from "@adminui-dev/antd-layout";
import { App, Button, Card, Col, Descriptions, Form, Input, Modal, Row, Tree } from "antd";
import { PlusOutlined } from "@ant-design/icons";
import { useIntl } from "react-intl";
import { PageHeader } from "@/components/PageHeader";
import { transformTreeData } from "@/utils/stringUtil";

interface DepartmentNode {
  id: number;
  parentId?: number;
  name: string;
  nameEn: string;
  code: string;
  leaderZh: string;
  leaderEn: string;
  headcount: number;
}

const INITIAL_DEPTS: DepartmentNode[] = [
  { id: 1, name: "admin-spring 总部", nameEn: "admin-spring HQ", code: "HQ-00", leaderZh: "周文琦", leaderEn: "Wenqi Zhou", headcount: 68 },
  { id: 2, parentId: 1, name: "研发中心", nameEn: "Engineering Center", code: "ENG-01", leaderZh: "张磊", leaderEn: "Lei Zhang", headcount: 24 },
  { id: 3, parentId: 1, name: "华东运营部", nameEn: "East China Operations", code: "OPS-02", leaderZh: "李伟", leaderEn: "Wei Li", headcount: 18 },
  { id: 4, parentId: 1, name: "市场推广部", nameEn: "Growth & Marketing", code: "MKT-03", leaderZh: "王浩", leaderEn: "Hao Wang", headcount: 14 },
  { id: 5, parentId: 1, name: "财务结算部", nameEn: "Finance & Settlement", code: "FIN-04", leaderZh: "陈静", leaderEn: "Jing Chen", headcount: 12 },
  { id: 6, parentId: 2, name: "基础架构组", nameEn: "Core Platform Team", code: "ENG-11", leaderZh: "赵宇", leaderEn: "Yu Zhao", headcount: 10 },
];

export default function SystemDepartmentsPage() {
  const { message } = App.useApp();
  const intl = useIntl();
  const isZh = intl.locale.startsWith("zh");
  const [depts, setDepts] = useState<DepartmentNode[]>(INITIAL_DEPTS);
  const [selectedId, setSelectedId] = useState<number>(1);
  const [modalOpen, setModalOpen] = useState(false);
  const [form] = Form.useForm();

  const treeData = useMemo(() => {
    const localized = depts.map((d) => ({ ...d, name: isZh ? d.name : d.nameEn }));
    return transformTreeData(localized);
  }, [depts, isZh]);

  const activeDept = depts.find((d) => d.id === selectedId) || depts[0];

  const handleAdd = async () => {
    const values = await form.validateFields();
    const nextId = Math.max(...depts.map((d) => d.id)) + 1;
    const created: DepartmentNode = {
      id: nextId,
      parentId: activeDept.id,
      name: values.name,
      nameEn: values.name,
      code: values.code,
      leaderZh: values.leader,
      leaderEn: values.leader,
      headcount: 1,
    };
    setDepts((prev) => [...prev, created]);
    setSelectedId(nextId);
    setModalOpen(false);
    form.resetFields();
    message.success(intl.formatMessage({ id: "global.save" }));
  };

  return (
    <Container mode="box">
      <PageHeader
        title={intl.formatMessage({ id: "departments.title" })}
        subtitle={intl.formatMessage({ id: "departments.subtitle" })}
        extra={
          <Button type="primary" icon={<PlusOutlined />} onClick={() => setModalOpen(true)}>
            {intl.formatMessage({ id: "departments.add" })}
          </Button>
        }
      />

      <Row gutter={[16, 16]}>
        <Col xs={24} lg={9}>
          <Card size="small" title={intl.formatMessage({ id: "departments.treeTitle" })}>
            <Tree
              defaultExpandAll
              selectedKeys={[selectedId]}
              onSelect={(keys) => {
                if (keys.length > 0) setSelectedId(Number(keys[0]));
              }}
              treeData={treeData}
            />
          </Card>
        </Col>

        <Col xs={24} lg={15}>
          <Card size="small" title={intl.formatMessage({ id: "departments.detailTitle" })}>
            <Descriptions column={1} bordered size="small">
              <Descriptions.Item label={isZh ? "部门名称" : "Department"}>
                <strong>{isZh ? activeDept.name : activeDept.nameEn}</strong>
              </Descriptions.Item>
              <Descriptions.Item label={intl.formatMessage({ id: "departments.code" })}>
                <span className="font-mono-num">{activeDept.code}</span>
              </Descriptions.Item>
              <Descriptions.Item label={intl.formatMessage({ id: "departments.leader" })}>
                {isZh ? activeDept.leaderZh : activeDept.leaderEn}
              </Descriptions.Item>
              <Descriptions.Item label={intl.formatMessage({ id: "departments.headcount" })}>
                <span className="tabular-nums">{activeDept.headcount}</span>
              </Descriptions.Item>
            </Descriptions>
          </Card>
        </Col>
      </Row>

      <Modal
        open={modalOpen}
        title={intl.formatMessage({ id: "departments.add" })}
        onCancel={() => setModalOpen(false)}
        onOk={handleAdd}
      >
        <Form form={form} layout="vertical" initialValues={{ code: `DEPT-${depts.length + 1}` }}>
          <Form.Item name="name" label={isZh ? "子部门名称" : "Sub-Department Name"} rules={[{ required: true }]}>
            <Input />
          </Form.Item>
          <Form.Item name="code" label={intl.formatMessage({ id: "departments.code" })} rules={[{ required: true }]}>
            <Input />
          </Form.Item>
          <Form.Item name="leader" label={intl.formatMessage({ id: "departments.leader" })} rules={[{ required: true }]}>
            <Input />
          </Form.Item>
        </Form>
      </Modal>
    </Container>
  );
}
