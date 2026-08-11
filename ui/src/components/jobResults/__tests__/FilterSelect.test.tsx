import { render, screen, fireEvent } from "@testing-library/react";
import { describe, it, expect, vi } from "vitest";
import FilterSelect from "../FilterSelect";

// Mock FilterDropdown to bypass portal rendering inside Vitest jsdom if necessary
vi.mock("../FilterDropdown", () => {
  return {
    default: ({ label, children }: { label: string; children: React.ReactNode }) => (
      <div data-testid="dropdown">
        <button data-testid="dropdown-trigger">{label}</button>
        <div data-testid="dropdown-content">{children}</div>
      </div>
    ),
    useFilterDropdownClose: () => vi.fn(),
  };
});

describe("FilterSelect", () => {
  const options = [
    { value: "", label: "Todas" },
    { value: "1", label: "React Developer" },
    { value: "2", label: "Python Backend" },
    { value: "3", label: "Data Engineer" },
  ];

  it("renders with placeholder when no value is selected", () => {
    render(
      <FilterSelect
        value=""
        options={options}
        onChange={vi.fn()}
        placeholder="Seleccionar búsqueda"
      />
    );
    expect(screen.getByTestId("dropdown-trigger").textContent).toBe("Seleccionar búsqueda");
  });

  it("renders the selected option label", () => {
    render(
      <FilterSelect
        value="1"
        options={options}
        onChange={vi.fn()}
        placeholder="Seleccionar búsqueda"
      />
    );
    expect(screen.getByTestId("dropdown-trigger").textContent).toBe("React Developer");
  });

  it("triggers onChange when an option is clicked", () => {
    const handleChange = vi.fn();
    render(
      <FilterSelect
        value=""
        options={options}
        onChange={handleChange}
        placeholder="Seleccionar búsqueda"
      />
    );

    const button = screen.getByText("Python Backend");
    fireEvent.click(button);

    expect(handleChange).toHaveBeenCalledWith("2");
  });

  it("shows search input when options count is greater than 5", () => {
    const manyOptions = [
      { value: "", label: "Todas" },
      { value: "1", label: "React Developer" },
      { value: "2", label: "Python Backend" },
      { value: "3", label: "Data Engineer" },
      { value: "4", label: "DevOps specialist" },
      { value: "5", label: "Product Manager" },
      { value: "6", label: "QA Automation" },
    ];

    render(
      <FilterSelect
        value=""
        options={manyOptions}
        onChange={vi.fn()}
        placeholder="Seleccionar búsqueda"
      />
    );

    const searchInput = screen.getByPlaceholderText("Buscar...");
    expect(searchInput).toBeDefined();

    // Test filtering search input
    fireEvent.change(searchInput, { target: { value: "React" } });
    expect(screen.getByText("React Developer")).toBeDefined();
    expect(screen.queryByText("Python Backend")).toBeNull();
  });

  it("calls onClear callback when clicking the X button", () => {
    const handleClear = vi.fn();
    render(
      <FilterSelect
        value="1"
        options={options}
        onChange={vi.fn()}
        placeholder="Seleccionar búsqueda"
        onClear={handleClear}
      />
    );

    const clearBtn = screen.getByTitle("Limpiar filtro");
    fireEvent.click(clearBtn);

    expect(handleClear).toHaveBeenCalledTimes(1);
  });
});
