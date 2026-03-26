use tauri::{
    menu::{Menu, MenuItem, PredefinedMenuItem},
    tray::{MouseButton, MouseButtonState, TrayIconBuilder, TrayIconEvent},
    Emitter, Manager,
};

/// Called from the frontend to update the unread message badge.
#[tauri::command]
fn set_unread_count(app: tauri::AppHandle, count: u32) {
    // Update tray tooltip to show unread count
    if let Some(tray) = app.tray_by_id("main-tray") {
        let tooltip = if count > 0 {
            format!("DX-Chat ({} unread)", count)
        } else {
            "DX-Chat".to_string()
        };
        let _ = tray.set_tooltip(Some(&tooltip));
    }

    // macOS: update dock badge via emit to all windows
    // (actual dock badge requires native macOS API beyond Tauri's current invoke scope)
    let _ = app.emit("unread-count", count);
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_opener::init())
        .plugin(tauri_plugin_updater::Builder::new().build())
        .setup(|app| {
            // ─── Build tray menu ─────────────────────────────────────────────
            let show_item = MenuItem::with_id(app, "show", "Show DX-Chat", true, None::<&str>)?;
            let sep = PredefinedMenuItem::separator(app)?;
            let new_chat_item = MenuItem::with_id(app, "new_chat", "New Chat", true, None::<&str>)?;
            let quit_item = MenuItem::with_id(app, "quit", "Quit DX-Chat", true, None::<&str>)?;

            let menu = Menu::with_items(app, &[&show_item, &sep, &new_chat_item, &quit_item])?;

            // ─── Build tray icon ─────────────────────────────────────────────
            let _tray = TrayIconBuilder::with_id("main-tray")
                .tooltip("DX-Chat")
                .icon(app.default_window_icon().unwrap().clone())
                .menu(&menu)
                .show_menu_on_left_click(false)
                .on_menu_event(|app, event| match event.id.as_ref() {
                    "show" => {
                        if let Some(win) = app.get_webview_window("main") {
                            let _ = win.show();
                            let _ = win.set_focus();
                            #[cfg(target_os = "macos")]
                            let _ = app.set_activation_policy(tauri::ActivationPolicy::Regular);
                        }
                    }
                    "new_chat" => {
                        if let Some(win) = app.get_webview_window("main") {
                            let _ = win.show();
                            let _ = win.set_focus();
                            #[cfg(target_os = "macos")]
                            let _ = app.set_activation_policy(tauri::ActivationPolicy::Regular);
                            let _ = win.emit("new-chat", ());
                        }
                    }
                    "quit" => {
                        app.exit(0);
                    }
                    _ => {}
                })
                .on_tray_icon_event(|tray, event| {
                    // Left-click: toggle window visibility
                    if let TrayIconEvent::Click {
                        button: MouseButton::Left,
                        button_state: MouseButtonState::Up,
                        ..
                    } = event
                    {
                        let app = tray.app_handle();
                        if let Some(win) = app.get_webview_window("main") {
                            match win.is_visible() {
                                Ok(true) => {
                                    let _ = win.hide();
                                    #[cfg(target_os = "macos")]
                                    let _ = app.set_activation_policy(tauri::ActivationPolicy::Accessory);
                                }
                                _ => {
                                    let _ = win.show();
                                    let _ = win.set_focus();
                                    #[cfg(target_os = "macos")]
                                    let _ = app.set_activation_policy(tauri::ActivationPolicy::Regular);
                                }
                            }
                        }
                    }
                })
                .build(app)?;

            Ok(())
        })
        // Close window → hide to tray (don't quit)
        .on_window_event(|window, event| {
            if let tauri::WindowEvent::CloseRequested { api, .. } = event {
                if window.label() == "main" {
                    let _ = window.hide();
                    api.prevent_close();
                    #[cfg(target_os = "macos")]
                    let _ = window.app_handle().set_activation_policy(tauri::ActivationPolicy::Accessory);
                }
            }
        })
        .invoke_handler(tauri::generate_handler![set_unread_count])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
