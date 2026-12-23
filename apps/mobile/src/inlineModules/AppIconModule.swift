internal import ExpoModulesCore
import UIKit

/// Switches between the alternate icons registered by plugins/withAlternateAppIcons.js.
class AppIconModule: Module {
  func definition() -> ModuleDefinition {
    Name("AppIconModule")

    // The alternate icons in this binary, so an over-the-air update never offers
    // one it lacks. The asset catalog compiler lists them in Info.plist.
    Constant("registeredIcons") { () -> [String] in
      let icons = Bundle.main.object(forInfoDictionaryKey: "CFBundleIcons") as? [String: Any]
      let alternates = icons?["CFBundleAlternateIcons"] as? [String: Any]
      return alternates.map { Array($0.keys) } ?? []
    }

    // `icons` (the alternate names) is only needed on Android.
    AsyncFunction("getAppIconName") { (_: [String]) -> String? in
      UIApplication.shared.alternateIconName
    }.runOnQueue(.main)

    // nil restores the primary icon. iOS shows its own confirmation alert.
    AsyncFunction("setAppIcon") { (name: String?, _: [String], promise: Promise) in
      UIApplication.shared.setAlternateIconName(name) { error in
        if let error {
          promise.reject(error)
        } else {
          promise.resolve(nil)
        }
      }
    }.runOnQueue(.main)
  }
}
