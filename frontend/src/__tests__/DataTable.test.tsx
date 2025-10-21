import { render, screen, fireEvent } from "@testing-library/react";
import { vi } from "vitest";
import DataTable from "../components/DataTable";

interface TestItem {
  id: string;
  name: string;
  value: number;
}

const mockData: TestItem[] = [
  { id: "1", name: "Item 1", value: 100 },
  { id: "2", name: "Item 2", value: 200 },
  { id: "3", name: "Item 3", value: 300 },
];

const mockColumns = [
  { key: "name", label: "Name" },
  { key: "value", label: "Value" },
];

describe("DataTable", () => {
  it("renders table headers", () => {
    render(
      <DataTable
        data={mockData}
        columns={mockColumns}
        totalCount={mockData.length}
        currentPage={1}
        pageSize={10}
        onPageChange={() => {}}
      />
    );

    expect(screen.getByText("Name")).toBeInTheDocument();
    expect(screen.getByText("Value")).toBeInTheDocument();
  });

  it("renders table data", () => {
    render(
      <DataTable
        data={mockData}
        columns={mockColumns}
        totalCount={mockData.length}
        currentPage={1}
        pageSize={10}
        onPageChange={() => {}}
      />
    );

    expect(screen.getByText("Item 1")).toBeInTheDocument();
    expect(screen.getByText("100")).toBeInTheDocument();
    expect(screen.getByText("Item 2")).toBeInTheDocument();
    expect(screen.getByText("200")).toBeInTheDocument();
  });

  it("handles pagination", () => {
    const onPageChange = vi.fn();
    render(
      <DataTable
        data={mockData}
        columns={mockColumns}
        totalCount={mockData.length}
        currentPage={1}
        pageSize={10}
        onPageChange={onPageChange}
      />
    );

    const nextButton = screen.getByText("Next");
    fireEvent.click(nextButton);
    expect(onPageChange).toHaveBeenCalledWith(2);
  });

  it("renders custom cell content", () => {
    const customColumns = [
      { key: "name", label: "Name" },
      {
        key: "value",
        label: "Value",
        render: (item: TestItem) => `$${item.value}`,
      },
    ];

    render(
      <DataTable
        data={mockData}
        columns={customColumns}
        totalCount={mockData.length}
        currentPage={1}
        pageSize={10}
        onPageChange={() => {}}
      />
    );

    expect(screen.getByText("$100")).toBeInTheDocument();
    expect(screen.getByText("$200")).toBeInTheDocument();
  });
});
