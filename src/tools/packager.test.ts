import { list } from "./packager"

describe("packager", () => {
  describe("list", () => {
    describe("npm", () => {
      it("should handle non-json input to parseFn", () => {
        const [cmd, parseFn] = list({ packagerName: "npm" })

        expect(cmd.includes("npm")).toBe(true)

        const input = `
            npm WARN config global \`--global\`, \`--local\` are deprecated. Use \`--location=global\` instead.
            npm WARN config global \`--global\`, \`--local\` are deprecated. Use \`--location=global\` instead.
            {
                "resolved": "file:../../Roaming/fnm/node-versions/v16.16.0/installation",
                "dependencies": {
                    "corepack": {
                        "version": "0.10.0"
                    },
                    "expo-cli": {
                        "version": "6.0.1"
                    },
                    "npm": {
                        "version": "8.11.0"
                    }
                }
            }
        `

        expect(() => parseFn(input)).not.toThrow()
      })

      it("should handle transforming input json string to expected shape", () => {
        const [cmd, parseFn] = list({ packagerName: "npm" })

        expect(cmd.includes("npm")).toBe(true)

        const input = `
            {
                "resolved": "file:../../Roaming/fnm/node-versions/v16.16.0/installation",
                "dependencies": {
                    "corepack": {
                        "version": "0.10.0"
                    },
                    "expo-cli": {
                        "version": "6.0.1"
                    },
                    "npm": {
                        "version": "8.11.0"
                    }
                }
            }
        `

        expect(parseFn(input)).toStrictEqual([
          ["corepack", "0.10.0"],
          ["expo-cli", "6.0.1"],
          ["npm", "8.11.0"],
        ])
      })
    })

    describe("pnpm", () => {
      it("lists global packages from each JSON project", () => {
        const [cmd, parseFn] = list({ packagerName: "pnpm", global: true })

        expect(cmd).toBe("pnpm list --global --depth=0 --json")

        const input = `[
          {
            "path": "/Users/example/Library/pnpm/global/5",
            "dependencies": {
              "expo-cli": { "version": "6.0.1" },
              "typescript": { "version": "5.9.3" }
            }
          }
        ]`

        expect(parseFn(input)).toStrictEqual([
          ["expo-cli", "6.0.1"],
          ["typescript", "5.9.3"],
        ])
      })
    })

    describe("bun", () => {
      it("parses package names and versions from the global tree", () => {
        const [cmd, parseFn] = list({ packagerName: "bun", global: true })

        expect(cmd).toBe("bun pm ls -g")

        const input = `
          /Users/example/.bun/install/global node_modules (2)
          ├── expo-cli@6.0.1
          └── @scope/example@1.2.3
        `

        expect(parseFn(input)).toStrictEqual([
          ["expo-cli", "6.0.1"],
          ["@scope/example", "1.2.3"],
        ])
      })
    })
  })
})
