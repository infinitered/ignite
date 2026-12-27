describe("generators sharp loading", () => {
  afterEach(() => {
    jest.dontMock("sharp")
    jest.resetModules()
  })

  it("imports the generators module when sharp cannot be loaded", () => {
    jest.resetModules()
    jest.doMock("sharp", () => {
      throw new Error("Cannot find module '../build/Release/sharp-win32-x64.node'")
    })

    let generators: typeof import("./generators") | undefined
    expect(() => {
      generators = require("./generators")
    }).not.toThrow()

    expect(typeof generators?.generateAppIcons).toBe("function")
    expect(typeof generators?.generateSplashScreen).toBe("function")
    expect(typeof generators?.validateAppIconGenerator).toBe("function")
    expect(typeof generators?.validateSplashScreenGenerator).toBe("function")
  })

  it("throws a helpful error when an image generator needs sharp", async () => {
    jest.resetModules()
    jest.doMock("sharp", () => {
      throw new Error("Cannot find module '../build/Release/sharp-win32-x64.node'")
    })
    const { generateAppIcons, generateSplashScreen } = require("./generators")

    await expect(generateAppIcons("expo")).rejects.toThrow(
      /could not load the "sharp" image library/,
    )
    await expect(
      generateSplashScreen({ androidSize: 180, iosSize: 212, backgroundColor: "#191015" }),
    ).rejects.toThrow(/Cannot find module '\.\.\/build\/Release\/sharp-win32-x64\.node'/)
  })

  it("does not load sharp when validating missing template files", async () => {
    jest.resetModules()
    const sharpMock = jest.fn()
    jest.doMock("sharp", () => sharpMock)
    const { validateAppIconGenerator } = require("./generators")

    const result = await validateAppIconGenerator("all", {})

    expect(result.isValid).toBe(false)
    expect(sharpMock).not.toHaveBeenCalled()
  })
})
