import AppKit
class SalonDelegate:NSObject, NSApplicationDelegate {
 var task: Process?
 let page=URL(string:"http://127.0.0.1:8731/")!
 func applicationDidFinishLaunching(_ n:Notification){
  let menu=NSMenu(),item=NSMenuItem(),sub=NSMenu()
  menu.addItem(item);item.submenu=sub
  sub.addItem(withTitle:"Kumandayı aç", action:#selector(show),keyEquivalent:"o").target=self
  sub.addItem(withTitle:"Salon’dan çık", action:#selector(NSApplication.terminate(_:)),keyEquivalent:"q")
  NSApp.mainMenu=menu
  show()
 }
 @objc func show(){
  if task?.isRunning==true { openBrowser();return }
  let p=Process()
  guard let node=["/opt/homebrew/bin/node","/usr/local/bin/node","/usr/bin/node"].first(where:{FileManager.default.isExecutableFile(atPath:$0)}) else { error("Node.js 20 veya üzerini yükle.");return }
  p.executableURL=URL(fileURLWithPath:node)
  p.arguments=[Bundle.main.resourceURL!.appendingPathComponent("server.cjs").path]
  do {try p.run();task=p} catch {self.error("Sunucu başlatılamadı.");return}
  DispatchQueue.main.asyncAfter(deadline:.now()+1){
    if p.isRunning {self.openBrowser()} else {
     URLSession.shared.dataTask(with:self.page){data,_,_ in
      let ok=String(data:data ?? Data(),encoding:.utf8)?.contains("Salon · TV kumandası")==true
      DispatchQueue.main.async{ if ok {self.openBrowser()} else {self.error("8731 bağlantı noktası kullanılıyor. Diğer Salon penceresini kontrol et.")} }
     }.resume()
    }
  }
 }
 func openBrowser(){
  if let chrome=NSWorkspace.shared.urlForApplication(withBundleIdentifier:"com.google.Chrome"){
    NSWorkspace.shared.open([page],withApplicationAt:chrome,configuration:NSWorkspace.OpenConfiguration(),completionHandler:nil)
  }else{ NSWorkspace.shared.open(page) }
 }
 func error(_ message:String){let a=NSAlert();a.messageText=message;a.runModal();NSApp.terminate(nil)}
 func applicationShouldHandleReopen(_ sender:NSApplication,hasVisibleWindows flag:Bool)->Bool{show();return true}
 func applicationWillTerminate(_ n:Notification){if task?.isRunning==true {task?.terminate()}}
}
let app=NSApplication.shared
let delegate=SalonDelegate()
app.delegate=delegate
app.setActivationPolicy(.regular)
app.run()
