import { describe, expect, it } from "vitest";

import {
  exampleCaseInputSchema,
  outputConfigurationSchema,
  parserPresetInputSchema,
  parserVersionInputSchema,
  transformationStepSchema,
  type TransformationStep,
} from "../types";

describe("parserConfig schemas — G1", () => {
  describe("transformationStepSchema", () => {
    const validBase = {
      id: "step-1",
      enabled: true,
      config: {},
    };

    it("parses a valid SPLIT_ONCE step", () => {
      const result = transformationStepSchema.parse({
        ...validBase,
        type: "SPLIT_ONCE",
      });
      expect(result.type).toBe("SPLIT_ONCE");
    });

    it("parses a valid MATCH_ALL step", () => {
      const result = transformationStepSchema.parse({
        ...validBase,
        type: "MATCH_ALL",
      });
      expect(result.type).toBe("MATCH_ALL");
    });

    it("parses a valid FLATTEN_ITEMS step", () => {
      const result = transformationStepSchema.parse({
        ...validBase,
        type: "FLATTEN_ITEMS",
      });
      expect(result.type).toBe("FLATTEN_ITEMS");
    });

    it("parses a valid GROUP_BY step", () => {
      const result = transformationStepSchema.parse({
        ...validBase,
        type: "GROUP_BY",
      });
      expect(result.type).toBe("GROUP_BY");
    });

    it("parses a valid SORT step", () => {
      const result = transformationStepSchema.parse({
        ...validBase,
        type: "SORT",
      });
      expect(result.type).toBe("SORT");
    });

    it("parses a step with config set to null", () => {
      const result = transformationStepSchema.parse({
        ...validBase,
        type: "TRIM",
        config: null,
      });
      expect(result.config).toBeNull();
    });

    it("rejects an unknown step type", () => {
      expect(() =>
        transformationStepSchema.parse({
          ...validBase,
          type: "UNKNOWN_TYPE" as TransformationStep["type"],
        }),
      ).toThrow();
    });

    it("rejects when id is empty string", () => {
      expect(() =>
        transformationStepSchema.parse({
          id: "",
          enabled: true,
          type: "TRIM",
          config: {},
        }),
      ).toThrow();
    });
  });

  describe("parserVersionInputSchema", () => {
    const validBase = {
      parserPresetId: "preset-1",
      label: "v1",
      steps: [{ id: "s1", type: "SPLIT_ONCE", enabled: true, config: {} }],
    };

    it("parses a valid draft version with lifecycle draft", () => {
      const input = {
        ...validBase,
        label: "draft-v1",
        outputConfiguration: {
          table: { columns: [] },
        },
      };
      const result = parserVersionInputSchema.parse(input);
      expect(result.parserPresetId).toBe("preset-1");
      expect(result.steps).toHaveLength(1);
    });

    it("parses a version without outputConfiguration (optional)", () => {
      const input = { ...validBase, label: "minimal-v1" };
      const result = parserVersionInputSchema.parse(input);
      expect(result.outputConfiguration).toBeUndefined();
    });

    it("rejects an invalid step type inside the version", () => {
      // Phase 9 only validates the input; lifecycle is set by the repo.
      // This test verifies the schema rejects an invalid step `type`
      // value inside the version's `steps` array.
      expect(() =>
        parserVersionInputSchema.parse({
          ...validBase,
          steps: [
            {
              id: "s1",
              type: "archived" as unknown as "SPLIT",
              enabled: true,
              config: {},
            },
          ],
        }),
      ).toThrow();
    });

    it("rejects when parserPresetId is empty", () => {
      expect(() =>
        parserVersionInputSchema.parse({
          ...validBase,
          parserPresetId: "",
        }),
      ).toThrow();
    });

    it("rejects when label is empty", () => {
      expect(() =>
        parserVersionInputSchema.parse({
          ...validBase,
          label: "",
        }),
      ).toThrow();
    });
  });

  describe("parserPresetInputSchema", () => {
    it("parses a user-created preset", () => {
      const result = parserPresetInputSchema.parse({
        name: "Lotto 4D",
        description: "Lotto 4D parser",
        builtIn: false,
      });
      expect(result.builtIn).toBe(false);
    });

    it("parses a built-in preset input (client never succeeds — rules enforce)", () => {
      const result = parserPresetInputSchema.parse({
        name: "H1 (built-in)",
        builtIn: true,
      });
      expect(result.builtIn).toBe(true);
      expect(result.description).toBeUndefined();
    });

    it("rejects when name is empty", () => {
      expect(() =>
        parserPresetInputSchema.parse({
          name: "",
          builtIn: false,
        }),
      ).toThrow();
    });
  });

  describe("exampleCaseInputSchema", () => {
    it("parses a valid example case", () => {
      const result = exampleCaseInputSchema.parse({
        name: "H1 minimal",
        rawInput: "H1=1234 5",
        expectedAggregatedRows: [{ value: "1234", breakdown: [], quantity: 5 }],
        expectedAtomicItems: 1,
        expectedTotalQuantity: 5,
      });
      expect(result.expectedAtomicItems).toBe(1);
      expect(result.expectedTotalQuantity).toBe(5);
    });

    it("parses without optional fields", () => {
      const result = exampleCaseInputSchema.parse({
        name: "minimal",
        rawInput: "H1=x",
        expectedAggregatedRows: [],
      });
      expect(result.expectedAtomicItems).toBeUndefined();
      expect(result.expectedTotalQuantity).toBeUndefined();
    });

    it("rejects when name is empty", () => {
      expect(() =>
        exampleCaseInputSchema.parse({
          name: "",
          rawInput: "H1=x",
          expectedAggregatedRows: [],
        }),
      ).toThrow();
    });

    it("rejects when rawInput is empty", () => {
      expect(() =>
        exampleCaseInputSchema.parse({
          name: "test",
          rawInput: "",
          expectedAggregatedRows: [],
        }),
      ).toThrow();
    });
  });

  describe("outputConfigurationSchema", () => {
    it("parses an empty output configuration", () => {
      const result = outputConfigurationSchema.parse({
        table: { columns: [] },
      });
      expect(result.table.columns).toEqual([]);
    });

    it("parses with summary cards", () => {
      const result = outputConfigurationSchema.parse({
        table: {
          columns: [{ id: "col-1", sourcePath: "value", label: "Value", type: "text" }],
          defaultSort: [{ columnId: "col-1", direction: "asc" }],
          density: "compact",
          showRowNumber: true,
        },
        summaryCards: [{ columnId: "col-1", function: "count", label: "Total rows" }],
      });
      expect(result.summaryCards).toHaveLength(1);
      expect(result.summaryCards![0].function).toBe("count");
    });

    it("parses a summary-card-less configuration", () => {
      const result = outputConfigurationSchema.parse({
        table: {
          columns: [
            {
              id: "c1",
              sourcePath: "value",
              label: "Code",
              type: "badge",
              alignment: "center",
              width: 120,
              hidden: false,
              sortable: true,
              mobileHidden: true,
            },
          ],
        },
      });
      expect(result.summaryCards).toBeUndefined();
    });

    it("rejects when table columns type is invalid", () => {
      expect(() =>
        outputConfigurationSchema.parse({
          table: {
            columns: [
              {
                id: "c1",
                sourcePath: "value",
                label: "Code",
                type: "invalid_type" as unknown as "text",
              },
            ],
          },
        }),
      ).toThrow();
    });

    it("rejects when table has no columns array", () => {
      expect(() =>
        outputConfigurationSchema.parse({
          table: { columns: "not-an-array" as unknown as [] },
        }),
      ).toThrow();
    });
  });
});
