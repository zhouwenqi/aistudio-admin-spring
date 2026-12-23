import { useMemo, useState } from "react";
import { Container } from "@adminui-dev/antd-layout";
import { App, Button, Form, Input, InputNumber, Modal, Select, Space, Switch, Table, Tag } from "antd";
import type { ColumnsType } from "antd/es/table";
import { PlusOutlined, SearchOutlined } from "@ant-design/icons";
import { useIntl } from "react-intl";
import { PageHeader } from "@/components/PageHeader";

interface ProductItem {
  sku: string;
  nameZh: string;
  nameEn: string;
  categoryZh: string;
  categoryEn: string;
  price: number;
  stock: number;
  sales30d: number;
  onShelf: boolean;
}

const INITIAL_PRODUCTS: ProductItem[] = [
  {
    sku: "SP-102",
    nameZh: "Spring Pro 企业级智能收银终端",
    nameEn: "Spring Pro Enterprise POS Terminal",
    categoryZh: "智能硬件",
    categoryEn: "Hardware",
    price: 2499,
    stock: 142,
    sales30d: 486,
    onShelf: true,
  },
  {
    sku: "SP-218",
    nameZh: "云门店全年商业授权包 (Standard)",
    nameEn: "Cloud Store Annual License (Standard)",
    categoryZh: "SaaS 订阅",
    categoryEn: "SaaS Subscription",
    price: 3600,
    stock: 999,
    sales30d: 312,
    onShelf: true,
  },
  {
    sku: "SP-409",
    nameZh: "热敏小票无线打印套装 80mm",
    nameEn: "Wireless 80mm Thermal Printer Kit",
    categoryZh: "外设配件",
    categoryEn: "Accessories",
    price: 499,
    stock: 18,
    sales30d: 620,
    onShelf: true,
  },
  {
    sku: "SP-512",
    nameZh: "多店聚合扫码立牌（金属定制版）",
    nameEn: "Multi-Pay Metal QR Counter Stand",
    categoryZh: "外设配件",
    categoryEn: "Accessories",
    price: 129,
    stock: 0,
    sales30d: 95,
    onShelf: false,
  },
];

export default function SalesProductsPage() {
  const { message } = App.useApp();
  const intl = useIntl();
  const isZh = intl.locale.startsWith("zh");
  const [rows, setRows] = useState<ProductItem[]>(INITIAL_PRODUCTS);
  const [category, setCategory] = useState<string>("all");
  const [keyword, setKeyword] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [form] = Form.useForm();

  const filtered = useMemo(() => {
    return rows.filter((item) => {
      if (category !== "all" && item.categoryEn !== category) return false;
      if (keyword.trim()) {
        const q = keyword.trim().toLowerCase();
        const name = (isZh ? item.nameZh : item.nameEn).toLowerCase();
        return item.sku.toLowerCase().includes(q) || name.includes(q);
      }
      return true;
    });
  }, [rows, category, keyword, isZh]);

  const toggleShelf = (sku: string, checked: boolean) => {
    setRows((prev) => prev.map((r) => (r.sku === sku ? { ...r, onShelf: checked } : r)));
    message.success(sku);
  };

  const handleAdd = async () => {
    const values = await form.validateFields();
    const nextItem: ProductItem = {
      sku: values.sku,
      nameZh: values.name,
      nameEn: values.name,
      categoryZh: values.category,
      categoryEn: values.category,
      price: values.price,
      stock: values.stock,
      sales30d: 0,
      onShelf: true,
    };
    setRows((prev) => [nextItem, ...prev]);
    setModalOpen(false);
    form.resetFields();
    message.success(intl.formatMessage({ id: "global.save" }));
  };

  const columns: ColumnsType<ProductItem> = [
    {
      title: intl.formatMessage({ id: "products.col.sku" }),
      dataIndex: "sku",
      width: 110,
      render: (v: string) => <span className="font-mono-num text-xs">{v}</span>,
    },
    {
      title: intl.formatMessage({ id: "products.col.name" }),
      key: "name",
      render: (_, r) => (isZh ? r.nameZh : r.nameEn),
    },
    {
      title: intl.formatMessage({ id: "products.col.category" }),
      key: "category",
      width: 150,
      render: (_, r) => (isZh ? r.categoryZh : r.categoryEn),
    },
    {
      title: intl.formatMessage({ id: "products.col.price" }),
      dataIndex: "price",
      align: "right",
      width: 120,
      render: (v: number) => <span className="tabular-nums">¥{v.toLocaleString()}</span>,
    },
    {
      title: intl.formatMessage({ id: "products.col.stock" }),
      dataIndex: "stock",
      align: "right",
      width: 130,
      render: (stock: number) => (
        <Space size={6}>
          <span className="tabular-nums">{stock}</span>
          {stock > 0 && stock <= 20 ? (
            <Tag color="orange">{intl.formatMessage({ id: "products.status.lowStock" })}</Tag>
          ) : null}
        </Space>
      ),
    },
    {
      title: intl.formatMessage({ id: "products.col.sales" }),
      dataIndex: "sales30d",
      align: "right",
      width: 110,
      render: (v: number) => <span className="tabular-nums">{v.toLocaleString()}</span>,
    },
    {
      title: intl.formatMessage({ id: "global.status" }),
      dataIndex: "onShelf",
      width: 140,
      render: (onShelf: boolean, r) => (
        <Space size={8}>
          <Switch checked={onShelf} size="small" onChange={(checked) => toggleShelf(r.sku, checked)} />
          <span style={{ fontSize: "12px" }}>
            {intl.formatMessage({ id: onShelf ? "products.status.onShelf" : "products.status.offShelf" })}
          </span>
        </Space>
      ),
    },
  ];

  return (
    <Container mode="box">
      <PageHeader
        title={intl.formatMessage({ id: "products.title" })}
        subtitle={intl.formatMessage({ id: "products.subtitle" })}
        extra={
          <Button type="primary" icon={<PlusOutlined />} onClick={() => setModalOpen(true)}>
            {intl.formatMessage({ id: "products.add" })}
          </Button>
        }
      />

      <Space wrap style={{ width: "100%", justifyContent: "space-between", marginBottom: "16px" }}>
        <Select
          value={category}
          onChange={setCategory}
          style={{ width: "180px" }}
          options={[
            { label: `${intl.formatMessage({ id: "products.col.category" })}: ${intl.formatMessage({ id: "global.all" })}`, value: "all" },
            { label: isZh ? "智能硬件" : "Hardware", value: "Hardware" },
            { label: isZh ? "SaaS 订阅" : "SaaS Subscription", value: "SaaS Subscription" },
            { label: isZh ? "外设配件" : "Accessories", value: "Accessories" },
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

      <Table<ProductItem>
        rowKey="sku"
        size="middle"
        columns={columns}
        dataSource={filtered}
        pagination={{ pageSize: 8 }}
      />

      <Modal
        open={modalOpen}
        title={intl.formatMessage({ id: "products.add" })}
        onCancel={() => setModalOpen(false)}
        onOk={handleAdd}
      >
        <Form form={form} layout="vertical" initialValues={{ category: "Hardware", price: 999, stock: 50 }}>
          <Form.Item name="sku" label={intl.formatMessage({ id: "products.col.sku" })} rules={[{ required: true }]}>
            <Input placeholder="SP-601" />
          </Form.Item>
          <Form.Item name="name" label={intl.formatMessage({ id: "products.col.name" })} rules={[{ required: true }]}>
            <Input />
          </Form.Item>
          <Form.Item name="category" label={intl.formatMessage({ id: "products.col.category" })} rules={[{ required: true }]}>
            <Select
              options={[
                { label: isZh ? "智能硬件" : "Hardware", value: "Hardware" },
                { label: isZh ? "SaaS 订阅" : "SaaS Subscription", value: "SaaS Subscription" },
                { label: isZh ? "外设配件" : "Accessories", value: "Accessories" },
              ]}
            />
          </Form.Item>
          <Space style={{ width: "100%" }} size="middle">
            <Form.Item name="price" label={intl.formatMessage({ id: "products.col.price" })} rules={[{ required: true }]}>
              <InputNumber min={1} style={{ width: "160px" }} />
            </Form.Item>
            <Form.Item name="stock" label={intl.formatMessage({ id: "products.col.stock" })} rules={[{ required: true }]}>
              <InputNumber min={0} style={{ width: "160px" }} />
            </Form.Item>
          </Space>
        </Form>
      </Modal>
    </Container>
  );
}
