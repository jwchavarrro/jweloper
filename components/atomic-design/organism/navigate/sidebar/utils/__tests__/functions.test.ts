import { getSidebarIcon, scrollToSameHash } from "../functions";
import { SIDEBAR_ICONS } from "../constants";

describe("getSidebarIcon", () => {
  it("should return icon when icon name exists", () => {
    const icon = getSidebarIcon("SquareTerminal");
    expect(icon).toBeDefined();
    expect(icon).toBe(SIDEBAR_ICONS.SquareTerminal);
  });

  it("should return default icon when icon name does not exist", () => {
    const consoleSpy = jest.spyOn(console, "warn").mockImplementation();

    const icon = getSidebarIcon("NonExistentIcon");

    expect(icon).toBeDefined();
    expect(consoleSpy).toHaveBeenCalledWith(
      'Icon "NonExistentIcon" not found in SIDEBAR_ICONS'
    );

    consoleSpy.mockRestore();
  });

  it("should return correct icon for all available icons", () => {
    Object.keys(SIDEBAR_ICONS).forEach((iconName) => {
      const icon = getSidebarIcon(iconName);
      expect(icon).toBe(SIDEBAR_ICONS[iconName]);
    });
  });
});

describe("scrollToSameHash", () => {
  const scrollIntoView = jest.fn();

  beforeEach(() => {
    scrollIntoView.mockClear();
    document.body.innerHTML = '<section id="sobre-mi"></section>';
    (document.getElementById("sobre-mi") as HTMLElement).scrollIntoView =
      scrollIntoView;
    window.history.replaceState(null, "", "/es/app-web#sobre-mi");
  });

  it("should scroll when the link points to the current page and hash", () => {
    expect(scrollToSameHash("/app-web#sobre-mi", "/app-web")).toBe(true);
    expect(scrollIntoView).toHaveBeenCalledWith(
      expect.objectContaining({ block: "start" })
    );
  });

  it("should not scroll when the hash is different", () => {
    expect(scrollToSameHash("/app-web#experiencia", "/app-web")).toBe(false);
    expect(scrollIntoView).not.toHaveBeenCalled();
  });

  it("should not scroll when the page is different", () => {
    expect(scrollToSameHash("/app-web#sobre-mi", "/ia-chat")).toBe(false);
  });

  it("should not scroll when the link has no hash", () => {
    expect(scrollToSameHash("/app-web", "/app-web")).toBe(false);
  });
});
