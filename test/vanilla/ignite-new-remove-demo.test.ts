import { filesystem } from "gluegun"
import * as tempy from "tempy"

import { runIgnite } from "../_test-helpers"

describe("ignite new --remove-demo", () => {
  test.each([
    ["--remove-demo", true],
    ["--remove-demo=true", true],
    ["--remove-demo=false", false],
  ])("respects %s with --yes", async (flag, shouldRemoveDemo) => {
    const tempDir = tempy.directory({ prefix: "ignite-remove-demo-" })
    const appPath = filesystem.path(tempDir, "DemoFlagApp")

    try {
      await runIgnite(
        `new DemoFlagApp --yes ${flag} --install-deps=false --git=false --no-timeout --packager=pnpm --target-path=${appPath}`,
      )

      expect(
        filesystem.exists(filesystem.path(appPath, "app/screens/DemoCommunityScreen.tsx")),
      ).toBe(shouldRemoveDemo ? false : "file")
      expect(filesystem.exists(filesystem.path(appPath, "app/navigators/DemoNavigator.tsx"))).toBe(
        shouldRemoveDemo ? false : "file",
      )
    } finally {
      filesystem.remove(tempDir)
    }
  })
})
