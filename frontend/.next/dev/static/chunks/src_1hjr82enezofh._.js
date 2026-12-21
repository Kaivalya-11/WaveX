(()=>{"use strict";(globalThis.TURBOPACK||(globalThis.TURBOPACK=[])).push(["object"==typeof document?document.currentScript:void 0,"[project]/src/components/NotificationPortal.tsx [app-client] (ecmascript)",((__turbopack_context__) => {


__turbopack_context__.s([
    "default",
    ()=>NotificationPortal
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/jsx-dev-runtime.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/index.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$circle$2d$alert$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__AlertCircle$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/circle-alert.js [app-client] (ecmascript) <export default as AlertCircle>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$circle$2d$check$2d$big$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__CheckCircle$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/circle-check-big.js [app-client] (ecmascript) <export default as CheckCircle>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$info$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Info$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/info.js [app-client] (ecmascript) <export default as Info>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$circle$2d$x$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__XCircle$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/circle-x.js [app-client] (ecmascript) <export default as XCircle>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$x$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__X$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/x.js [app-client] (ecmascript) <export default as X>");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$context$2f$NotificationContext$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/context/NotificationContext.tsx [app-client] (ecmascript)");
;
var _s = __turbopack_context__.k.signature();
"use client";
;
;
;
function NotificationPortal() {
    _s();
    const { notification, hidePrompt } = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$context$2f$NotificationContext$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useNotification"])();
    const [isVisible, setIsVisible] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(false);
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useEffect"])({
        "NotificationPortal.useEffect": ()=>{
            if (notification.isOpen) {
                setIsVisible(true);
            } else {
                const timer = setTimeout({
                    "NotificationPortal.useEffect.timer": ()=>setIsVisible(false)
                }["NotificationPortal.useEffect.timer"], 300);
                return ({
                    "NotificationPortal.useEffect": ()=>clearTimeout(timer)
                })["NotificationPortal.useEffect"];
            }
        }
    }["NotificationPortal.useEffect"], [
        notification.isOpen
    ]);
    if (!isVisible && !notification.isOpen) return null;
    const getIcon = ()=>{
        switch(notification.type){
            case 'success':
                return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$circle$2d$check$2d$big$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__CheckCircle$3e$__["CheckCircle"], {
                    size: 32,
                    color: "#4ade80"
                }, void 0, false, {
                    fileName: "[project]/src/components/NotificationPortal.tsx",
                    lineNumber: 24,
                    columnNumber: 30
                }, this);
            case 'error':
                return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$circle$2d$x$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__XCircle$3e$__["XCircle"], {
                    size: 32,
                    color: "#f87171"
                }, void 0, false, {
                    fileName: "[project]/src/components/NotificationPortal.tsx",
                    lineNumber: 25,
                    columnNumber: 28
                }, this);
            case 'warning':
                return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$circle$2d$alert$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__AlertCircle$3e$__["AlertCircle"], {
                    size: 32,
                    color: "#fbbf24"
                }, void 0, false, {
                    fileName: "[project]/src/components/NotificationPortal.tsx",
                    lineNumber: 26,
                    columnNumber: 30
                }, this);
            default:
                return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$info$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Info$3e$__["Info"], {
                    size: 32,
                    color: "#60a5fa"
                }, void 0, false, {
                    fileName: "[project]/src/components/NotificationPortal.tsx",
                    lineNumber: 27,
                    columnNumber: 23
                }, this);
        }
    };
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
        style: {
            position: 'fixed',
            inset: 0,
            zIndex: 9999,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            background: 'rgba(0, 0, 0, 0.7)',
            backdropFilter: 'blur(8px)',
            opacity: notification.isOpen ? 1 : 0,
            transition: 'opacity 0.3s ease',
            padding: '24px'
        },
        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
            style: {
                width: 'min(420px, 90%)',
                background: '#050B14',
                border: '1px solid #10283e',
                borderRadius: 24,
                padding: '32px 24px',
                boxShadow: '0 24px 60px rgba(0,0,0,0.6)',
                color: '#fff',
                transform: notification.isOpen ? 'scale(1) translateY(0)' : 'scale(0.95) translateY(10px)',
                transition: 'transform 0.3s cubic-bezier(0.34, 1.56, 0.64, 1)',
                textAlign: 'center',
                position: 'relative',
                overflow: 'hidden'
            },
            children: [
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                    style: {
                        position: 'absolute',
                        top: -50,
                        left: '50%',
                        transform: 'translateX(-50%)',
                        width: 200,
                        height: 100,
                        background: notification.type === 'error' ? 'rgba(239, 68, 68, 0.15)' : 'rgba(0, 180, 216, 0.15)',
                        filter: 'blur(40px)',
                        borderRadius: '50%',
                        zIndex: 0
                    }
                }, void 0, false, {
                    fileName: "[project]/src/components/NotificationPortal.tsx",
                    lineNumber: 59,
                    columnNumber: 9
                }, this),
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                    style: {
                        position: 'relative',
                        zIndex: 1
                    },
                    children: [
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                            style: {
                                marginBottom: 20,
                                display: 'flex',
                                justifyContent: 'center'
                            },
                            children: getIcon()
                        }, void 0, false, {
                            fileName: "[project]/src/components/NotificationPortal.tsx",
                            lineNumber: 73,
                            columnNumber: 11
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                            style: {
                                fontSize: 13,
                                fontWeight: 800,
                                textTransform: 'uppercase',
                                letterSpacing: 2,
                                color: '#8d99ae',
                                marginBottom: 12
                            },
                            children: "Notification"
                        }, void 0, false, {
                            fileName: "[project]/src/components/NotificationPortal.tsx",
                            lineNumber: 77,
                            columnNumber: 11
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                            style: {
                                fontSize: 18,
                                fontWeight: 700,
                                lineHeight: 1.5,
                                marginBottom: 32,
                                color: '#f1f5f9'
                            },
                            children: notification.message
                        }, void 0, false, {
                            fileName: "[project]/src/components/NotificationPortal.tsx",
                            lineNumber: 81,
                            columnNumber: 11
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                            style: {
                                display: 'flex',
                                gap: 12
                            },
                            children: [
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                    onClick: ()=>{
                                        if (notification.onConfirm) notification.onConfirm();
                                        hidePrompt();
                                    },
                                    style: {
                                        flex: 1,
                                        padding: '14px 20px',
                                        borderRadius: 16,
                                        border: 'none',
                                        background: notification.type === 'error' ? '#ef4444' : '#00b4d8',
                                        color: '#fff',
                                        fontWeight: 800,
                                        fontSize: 15,
                                        cursor: 'pointer',
                                        boxShadow: '0 8px 20px rgba(0, 180, 216, 0.3)',
                                        transition: 'transform 0.1s, background 0.2s'
                                    },
                                    children: "OK"
                                }, void 0, false, {
                                    fileName: "[project]/src/components/NotificationPortal.tsx",
                                    lineNumber: 86,
                                    columnNumber: 13
                                }, this),
                                notification.onConfirm && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                    onClick: hidePrompt,
                                    style: {
                                        flex: 1,
                                        padding: '14px 20px',
                                        borderRadius: 16,
                                        border: '1px solid #10283e',
                                        background: 'transparent',
                                        color: '#8d99ae',
                                        fontWeight: 800,
                                        fontSize: 15,
                                        cursor: 'pointer',
                                        transition: 'background 0.2s'
                                    },
                                    children: "Cancel"
                                }, void 0, false, {
                                    fileName: "[project]/src/components/NotificationPortal.tsx",
                                    lineNumber: 109,
                                    columnNumber: 15
                                }, this)
                            ]
                        }, void 0, true, {
                            fileName: "[project]/src/components/NotificationPortal.tsx",
                            lineNumber: 85,
                            columnNumber: 11
                        }, this)
                    ]
                }, void 0, true, {
                    fileName: "[project]/src/components/NotificationPortal.tsx",
                    lineNumber: 72,
                    columnNumber: 9
                }, this),
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                    onClick: hidePrompt,
                    "aria-label": "Close notification",
                    style: {
                        position: 'absolute',
                        top: 16,
                        right: 16,
                        background: 'none',
                        border: 'none',
                        color: '#4b5563',
                        cursor: 'pointer',
                        padding: 8,
                        transition: 'color 0.2s'
                    },
                    children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$x$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__X$3e$__["X"], {
                        size: 20
                    }, void 0, false, {
                        fileName: "[project]/src/components/NotificationPortal.tsx",
                        lineNumber: 145,
                        columnNumber: 11
                    }, this)
                }, void 0, false, {
                    fileName: "[project]/src/components/NotificationPortal.tsx",
                    lineNumber: 130,
                    columnNumber: 9
                }, this)
            ]
        }, void 0, true, {
            fileName: "[project]/src/components/NotificationPortal.tsx",
            lineNumber: 45,
            columnNumber: 7
        }, this)
    }, void 0, false, {
        fileName: "[project]/src/components/NotificationPortal.tsx",
        lineNumber: 32,
        columnNumber: 5
    }, this);
}
_s(NotificationPortal, "f8RLYCU1IVqQAFILEbthf9Zt6IQ=", false, function() {
    return [
        __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$context$2f$NotificationContext$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useNotification"]
    ];
});
_c = NotificationPortal;
var _c;
__turbopack_context__.k.register(_c, "NotificationPortal");
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),"[project]/src/components/Providers.tsx [app-client] (ecmascript)",((__turbopack_context__) => {


__turbopack_context__.s([
    "default",
    ()=>Providers
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/jsx-dev-runtime.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$context$2f$NotificationContext$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/context/NotificationContext.tsx [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$context$2f$AuthContext$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/context/AuthContext.tsx [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$context$2f$PlaylistContext$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/context/PlaylistContext.tsx [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$context$2f$PlayerContext$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/context/PlayerContext.tsx [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$context$2f$DeviceContext$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/context/DeviceContext.tsx [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$context$2f$ThemeContext$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/context/ThemeContext.tsx [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$components$2f$NotificationPortal$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/components/NotificationPortal.tsx [app-client] (ecmascript)");
"use client";
;
;
;
;
;
;
;
;
function Providers({ children }) {
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$context$2f$ThemeContext$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["ThemeProvider"], {
        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$context$2f$NotificationContext$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["NotificationProvider"], {
            children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$context$2f$AuthContext$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["AuthProvider"], {
                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$context$2f$DeviceContext$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["DeviceProvider"], {
                    children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$context$2f$PlaylistContext$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["PlaylistProvider"], {
                        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$context$2f$PlayerContext$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["PlayerProvider"], {
                            children: [
                                children,
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$components$2f$NotificationPortal$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"], {}, void 0, false, {
                                    fileName: "[project]/src/components/Providers.tsx",
                                    lineNumber: 21,
                                    columnNumber: 17
                                }, this)
                            ]
                        }, void 0, true, {
                            fileName: "[project]/src/components/Providers.tsx",
                            lineNumber: 19,
                            columnNumber: 15
                        }, this)
                    }, void 0, false, {
                        fileName: "[project]/src/components/Providers.tsx",
                        lineNumber: 18,
                        columnNumber: 13
                    }, this)
                }, void 0, false, {
                    fileName: "[project]/src/components/Providers.tsx",
                    lineNumber: 17,
                    columnNumber: 11
                }, this)
            }, void 0, false, {
                fileName: "[project]/src/components/Providers.tsx",
                lineNumber: 16,
                columnNumber: 9
            }, this)
        }, void 0, false, {
            fileName: "[project]/src/components/Providers.tsx",
            lineNumber: 15,
            columnNumber: 7
        }, this)
    }, void 0, false, {
        fileName: "[project]/src/components/Providers.tsx",
        lineNumber: 14,
        columnNumber: 5
    }, this);
}
_c = Providers;
var _c;
__turbopack_context__.k.register(_c, "Providers");
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),"[project]/src/context/AuthContext.tsx [app-client] (ecmascript)",((__turbopack_context__) => {


__turbopack_context__.s([
    "AuthProvider",
    ()=>AuthProvider,
    "useAuth",
    ()=>useAuth
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/jsx-dev-runtime.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/index.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$firebase$2f$auth$2f$dist$2f$esm$2f$index$2e$esm$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$locals$3e$__ = __turbopack_context__.i("[project]/node_modules/firebase/auth/dist/esm/index.esm.js [app-client] (ecmascript) <locals>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$auth$2f$dist$2f$esm$2f$index$2d$dfb5c973$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__z__as__onAuthStateChanged$3e$__ = __turbopack_context__.i("[project]/node_modules/@firebase/auth/dist/esm/index-dfb5c973.js [app-client] (ecmascript) <export z as onAuthStateChanged>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$auth$2f$dist$2f$esm$2f$index$2d$dfb5c973$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__D__as__signOut$3e$__ = __turbopack_context__.i("[project]/node_modules/@firebase/auth/dist/esm/index-dfb5c973.js [app-client] (ecmascript) <export D as signOut>");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$services$2f$firebase$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/services/firebase.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$services$2f$api$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/services/api.ts [app-client] (ecmascript)");
;
var _s = __turbopack_context__.k.signature(), _s1 = __turbopack_context__.k.signature();
"use client";
;
;
;
;
const AuthContext = /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["createContext"])({
    currentUser: null,
    userPreferences: null,
    loginWithGoogle: async ()=>{
        throw new Error("Auth not initialized");
    },
    logout: async ()=>{}
});
const useAuth = ()=>{
    _s();
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useContext"])(AuthContext);
};
_s(useAuth, "gDsCjeeItUuvgOWf1v4qoK9RF6k=");
function AuthProvider({ children }) {
    _s1();
    const [currentUser, setCurrentUser] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(null);
    const [loading, setLoading] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(true);
    const [userPreferences, setUserPreferences] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(null);
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useEffect"])({
        "AuthProvider.useEffect": ()=>{
            const unsubscribe = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$auth$2f$dist$2f$esm$2f$index$2d$dfb5c973$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__z__as__onAuthStateChanged$3e$__["onAuthStateChanged"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$services$2f$firebase$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["auth"], {
                "AuthProvider.useEffect.unsubscribe": async (user)=>{
                    setCurrentUser(user);
                    if (user) {
                        try {
                            const res = await fetch(`${__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$services$2f$api$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["API_BASE_URL"]}/api/users`, {
                                method: 'POST',
                                headers: {
                                    'Content-Type': 'application/json'
                                },
                                body: JSON.stringify({
                                    googleId: user.uid,
                                    name: user.displayName,
                                    email: user.email,
                                    avatar: user.photoURL
                                })
                            });
                            const data = await res.json();
                            if (data && data.preferences) {
                                setUserPreferences(data.preferences);
                                localStorage.setItem("soundify_search_view", data.preferences.searchView || "list");
                            }
                        } catch (err) {
                            console.error("Failed to sync user with MongoDB:", err);
                        }
                    } else {
                        setUserPreferences(null);
                    }
                    setLoading(false);
                }
            }["AuthProvider.useEffect.unsubscribe"]);
            return unsubscribe;
        }
    }["AuthProvider.useEffect"], []);
    const logout = ()=>(0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$auth$2f$dist$2f$esm$2f$index$2d$dfb5c973$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__D__as__signOut$3e$__["signOut"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$services$2f$firebase$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["auth"]);
    const value = {
        currentUser,
        userPreferences,
        loginWithGoogle: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$services$2f$firebase$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["loginWithGoogle"],
        logout
    };
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(AuthContext.Provider, {
        value: value,
        children: !loading && children
    }, void 0, false, {
        fileName: "[project]/src/context/AuthContext.tsx",
        lineNumber: 74,
        columnNumber: 5
    }, this);
}
_s1(AuthProvider, "1eY3df3Y4EES4XPqlsQdF8QAtl4=");
_c = AuthProvider;
var _c;
__turbopack_context__.k.register(_c, "AuthProvider");
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),"[project]/src/context/DeviceContext.tsx [app-client] (ecmascript)",((__turbopack_context__) => {


__turbopack_context__.s([
    "DeviceProvider",
    ()=>DeviceProvider,
    "useConnectedDevice",
    ()=>useConnectedDevice
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/jsx-dev-runtime.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/index.js [app-client] (ecmascript)");
;
var _s = __turbopack_context__.k.signature(), _s1 = __turbopack_context__.k.signature();
"use client";
;
const DEFAULT_STORAGE = {
    diskName: 'Local Disk (C:)',
    fsType: 'NTFS Encrypted',
    totalGB: 475.6,
    usedGB: 207.0,
    freeGB: 268.6
};
const DEFAULT_DEVICE = {
    label: 'AirBass Earbuds',
    shortName: 'AirBass Earbuds',
    type: 'earbuds',
    isActive: true
};
const DeviceContext = /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["createContext"])({
    device: DEFAULT_DEVICE,
    allDevices: [
        DEFAULT_DEVICE
    ],
    storage: DEFAULT_STORAGE,
    selectDevice: ()=>{},
    promptDevicePicker: async ()=>{}
});
function parseDevice(label, deviceId) {
    const lower = (label || '').toLowerCase();
    let type = 'speaker';
    if (lower.includes('earbud') || lower.includes('airdopes') || lower.includes('airbass') || lower.includes('buds') || lower.includes('airpod')) {
        type = 'earbuds';
    } else if (lower.includes('headphone') || lower.includes('headset')) {
        type = 'headphones';
    } else if (lower.includes('bluetooth') || lower.includes('wireless')) {
        type = 'bluetooth';
    }
    // Clean label
    let clean = label.replace(/^Default - /i, '').replace(/^Communications - /i, '').replace(/\(Hands-Free.*?\)/i, '').trim();
    if (!clean || clean === 'Default') {
        clean = 'AirBass Earbuds';
    }
    let short = clean;
    if (clean.includes('AirBass')) short = 'AirBass Earbuds';
    else if (clean.includes('Airdopes')) short = 'Airdopes';
    else if (clean.includes('Realtek')) short = 'Speakers';
    else if (short.length > 18) short = short.slice(0, 16) + '...';
    return {
        label: clean,
        shortName: short,
        type,
        deviceId
    };
}
function DeviceProvider({ children }) {
    _s();
    const [device, setDevice] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(DEFAULT_DEVICE);
    const [allDevices, setAllDevices] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])([
        DEFAULT_DEVICE
    ]);
    const [storage, setStorage] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(DEFAULT_STORAGE);
    const refreshDevices = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "DeviceProvider.useCallback[refreshDevices]": async ()=>{
            try {
                // 1. Fetch system detected active devices from backend
                const res = await fetch('/api/device');
                if (res.ok) {
                    const data = await res.json();
                    if (data.storage) {
                        setStorage(data.storage);
                    }
                    if (data.deviceName) {
                        const sysDevice = {
                            label: data.deviceName,
                            shortName: data.shortName || data.deviceName,
                            type: data.type || 'earbuds',
                            isActive: true
                        };
                        setDevice(sysDevice);
                        if (Array.isArray(data.devices) && data.devices.length > 0) {
                            setAllDevices(data.devices.map({
                                "DeviceProvider.useCallback[refreshDevices]": (d)=>({
                                        label: d.label,
                                        shortName: d.shortName || d.label,
                                        type: d.type || 'speaker',
                                        isActive: d.label === sysDevice.label
                                    })
                            }["DeviceProvider.useCallback[refreshDevices]"]));
                        }
                    }
                }
                // 2. Query browser MediaDevices API if available
                if (typeof navigator !== 'undefined' && navigator.mediaDevices?.enumerateDevices) {
                    const devList = await navigator.mediaDevices.enumerateDevices();
                    const audioOutputs = devList.filter({
                        "DeviceProvider.useCallback[refreshDevices].audioOutputs": (d)=>d.kind === 'audiooutput' && d.label
                    }["DeviceProvider.useCallback[refreshDevices].audioOutputs"]);
                    if (audioOutputs.length > 0) {
                        const parsedList = audioOutputs.map({
                            "DeviceProvider.useCallback[refreshDevices].parsedList": (d)=>parseDevice(d.label, d.deviceId)
                        }["DeviceProvider.useCallback[refreshDevices].parsedList"]);
                        // Select preferred device (earbuds/headphones first, else default)
                        const preferred = parsedList.find({
                            "DeviceProvider.useCallback[refreshDevices]": (d)=>d.type === 'earbuds' || d.type === 'headphones'
                        }["DeviceProvider.useCallback[refreshDevices]"]) || parsedList[0];
                        if (preferred) {
                            setDevice(preferred);
                        }
                        setAllDevices(parsedList);
                    }
                }
            } catch  {
            // Keep existing default
            }
        }
    }["DeviceProvider.useCallback[refreshDevices]"], []);
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useEffect"])({
        "DeviceProvider.useEffect": ()=>{
            refreshDevices();
            if (typeof navigator !== 'undefined' && navigator.mediaDevices?.addEventListener) {
                const handler = {
                    "DeviceProvider.useEffect.handler": ()=>refreshDevices()
                }["DeviceProvider.useEffect.handler"];
                navigator.mediaDevices.addEventListener('devicechange', handler);
                return ({
                    "DeviceProvider.useEffect": ()=>navigator.mediaDevices.removeEventListener('devicechange', handler)
                })["DeviceProvider.useEffect"];
            }
        }
    }["DeviceProvider.useEffect"], [
        refreshDevices
    ]);
    const selectDevice = (newDevice)=>{
        setDevice(newDevice);
        setAllDevices((prev)=>prev.map((d)=>({
                    ...d,
                    isActive: d.label === newDevice.label
                })));
    };
    const promptDevicePicker = async ()=>{
        if (typeof navigator !== 'undefined' && navigator.mediaDevices?.selectAudioOutput) {
            try {
                const selected = await navigator.mediaDevices.selectAudioOutput();
                if (selected?.label) {
                    const parsed = parseDevice(selected.label, selected.deviceId);
                    selectDevice(parsed);
                }
            } catch (err) {
                if (err.name !== 'AbortError') {
                    console.warn('selectAudioOutput error:', err);
                }
            }
        } else {
            await refreshDevices();
        }
    };
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(DeviceContext.Provider, {
        value: {
            device,
            allDevices,
            storage,
            selectDevice,
            promptDevicePicker
        },
        children: children
    }, void 0, false, {
        fileName: "[project]/src/context/DeviceContext.tsx",
        lineNumber: 172,
        columnNumber: 5
    }, this);
}
_s(DeviceProvider, "Hj26W4QieQ/fo3URaCrNk0+UWHU=");
_c = DeviceProvider;
function useConnectedDevice() {
    _s1();
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useContext"])(DeviceContext);
}
_s1(useConnectedDevice, "gDsCjeeItUuvgOWf1v4qoK9RF6k=");
var _c;
__turbopack_context__.k.register(_c, "DeviceProvider");
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),"[project]/src/context/NotificationContext.tsx [app-client] (ecmascript)",((__turbopack_context__) => {


__turbopack_context__.s([
    "NotificationProvider",
    ()=>NotificationProvider,
    "useNotification",
    ()=>useNotification
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/jsx-dev-runtime.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/index.js [app-client] (ecmascript)");
;
var _s = __turbopack_context__.k.signature(), _s1 = __turbopack_context__.k.signature();
"use client";
;
const NotificationContext = /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["createContext"])({
    notification: {
        isOpen: false,
        message: '',
        type: 'info',
        onConfirm: null
    },
    showPrompt: ()=>{},
    hidePrompt: ()=>{}
});
function useNotification() {
    _s();
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useContext"])(NotificationContext);
}
_s(useNotification, "gDsCjeeItUuvgOWf1v4qoK9RF6k=");
function NotificationProvider({ children }) {
    _s1();
    const [notification, setNotification] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])({
        isOpen: false,
        message: '',
        type: 'info',
        onConfirm: null
    });
    const showPrompt = (message, type = 'info', onConfirm = null)=>{
        setNotification({
            isOpen: true,
            message,
            type,
            onConfirm
        });
    };
    const hidePrompt = ()=>{
        setNotification((prev)=>({
                ...prev,
                isOpen: false
            }));
    };
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(NotificationContext.Provider, {
        value: {
            showPrompt,
            hidePrompt,
            notification
        },
        children: children
    }, void 0, false, {
        fileName: "[project]/src/context/NotificationContext.tsx",
        lineNumber: 48,
        columnNumber: 5
    }, this);
}
_s1(NotificationProvider, "RzHKRD8EY4f4ZfMQd37WG0X+ESc=");
_c = NotificationProvider;
var _c;
__turbopack_context__.k.register(_c, "NotificationProvider");
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),"[project]/src/context/PlayerContext.tsx [app-client] (ecmascript)",((__turbopack_context__) => {


__turbopack_context__.s([
    "PlayerProvider",
    ()=>PlayerProvider,
    "usePlayer",
    ()=>usePlayer
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/jsx-dev-runtime.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/index.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$context$2f$AuthContext$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/context/AuthContext.tsx [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$context$2f$NotificationContext$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/context/NotificationContext.tsx [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$services$2f$api$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/services/api.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$mediaAssets$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/mediaAssets.ts [app-client] (ecmascript)");
;
var _s = __turbopack_context__.k.signature(), _s1 = __turbopack_context__.k.signature();
"use client";
;
;
;
;
;
const PlayerContext = /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["createContext"])({
    currentTrack: null,
    queue: [],
    isPlaying: false,
    togglePlay: ()=>{},
    playTrack: ()=>{},
    progress: 0,
    duration: 0,
    seek: ()=>{},
    shuffle: false,
    setShuffle: ()=>{},
    repeat: "off",
    setRepeat: ()=>{},
    sleepTimerRemaining: null,
    setSleepTimer: ()=>{},
    playNextInQueue: ()=>{},
    moveQueueItem: ()=>{},
    removeFromQueue: ()=>{},
    liked: new Set(),
    likedTracks: [],
    toggleLike: ()=>{},
    recentlyPlayed: [],
    playNext: ()=>{},
    playPrev: ()=>{},
    isBuffering: false,
    hasError: false,
    volume: 1,
    setVolume: ()=>{},
    isMuted: false,
    setIsMuted: ()=>{}
});
const YOUTUBE_ID_REGEX = /^[a-zA-Z0-9_-]{11}$/;
const PlayerProvider = ({ children })=>{
    _s();
    const audioRef = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useRef"])(null);
    const ytPlayerRef = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useRef"])(null);
    const activeEngineRef = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useRef"])('html5');
    const backendAvailableRef = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useRef"])(true);
    const pendingYtVideoRef = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useRef"])(null);
    const [currentTrack, setCurrentTrack] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(null);
    const currentTrackRef = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useRef"])(null);
    const [queue, setQueue] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])([]);
    const [isPlaying, setIsPlaying] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(false);
    const [progress, setProgress] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(0);
    const [duration, setDuration] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(0);
    const [shuffle, setShuffle] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(false);
    const [repeat, setRepeat] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])("off");
    const [sleepTimerRemaining, setSleepTimerRemaining] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(null);
    const preFadeVolumeRef = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useRef"])(1);
    const { currentUser } = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$context$2f$AuthContext$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useAuth"])();
    const { showPrompt } = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$context$2f$NotificationContext$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useNotification"])();
    const [likedTracks, setLikedTracks] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])({
        "PlayerProvider.useState": ()=>{
            if ("TURBOPACK compile-time truthy", 1) {
                try {
                    const saved = localStorage.getItem("wavex_liked_songs");
                    if (saved) {
                        const parsed = JSON.parse(saved);
                        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
                    }
                } catch  {}
            }
            return __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$mediaAssets$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["CORE_TRACKS"];
        }
    }["PlayerProvider.useState"]);
    const [liked, setLiked] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])({
        "PlayerProvider.useState": ()=>{
            if ("TURBOPACK compile-time truthy", 1) {
                try {
                    const saved = localStorage.getItem("wavex_liked_songs");
                    if (saved) {
                        const parsed = JSON.parse(saved);
                        if (Array.isArray(parsed) && parsed.length > 0) {
                            return new Set(parsed.map({
                                "PlayerProvider.useState": (item)=>item.trackId || item.id
                            }["PlayerProvider.useState"]));
                        }
                    }
                } catch  {}
            }
            return new Set(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$mediaAssets$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["CORE_TRACKS"].map({
                "PlayerProvider.useState": (t)=>t.id
            }["PlayerProvider.useState"]));
        }
    }["PlayerProvider.useState"]);
    const [recentlyPlayed, setRecentlyPlayed] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])([]);
    const [isBuffering, setIsBuffering] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(false);
    const [hasError, setHasError] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(false);
    const [volume, setVolume] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(1);
    const [isMuted, setIsMuted] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(false);
    const playRequestIdRef = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useRef"])(0);
    const handleNextRef = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useRef"])({
        "PlayerProvider.useRef[handleNextRef]": ()=>{}
    }["PlayerProvider.useRef[handleNextRef]"]);
    // Keep currentTrackRef in sync
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useEffect"])({
        "PlayerProvider.useEffect": ()=>{
            currentTrackRef.current = currentTrack;
        }
    }["PlayerProvider.useEffect"], [
        currentTrack
    ]);
    // Fetch user data from DB on load and sync with local storage
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useEffect"])({
        "PlayerProvider.useEffect": ()=>{
            if (currentUser) {
                fetch(`${__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$services$2f$api$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["API_BASE_URL"]}/api/likes?userId=${currentUser.uid}`).then({
                    "PlayerProvider.useEffect": (res)=>res.json()
                }["PlayerProvider.useEffect"]).then({
                    "PlayerProvider.useEffect": (data)=>{
                        if (Array.isArray(data) && data.length > 0) {
                            const mapped = data.map({
                                "PlayerProvider.useEffect.mapped": (item)=>({
                                        id: item.trackId || item.id,
                                        trackId: item.trackId || item.id,
                                        title: item.title || 'Unknown Title',
                                        artist: item.artist || 'Unknown Artist',
                                        album: item.album || 'Single',
                                        duration: item.duration || 213,
                                        cover: item.cover || (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$mediaAssets$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["getFallbackCover"])(item.trackId || item.id),
                                        src: item.src || `/api/stream?videoId=${item.trackId || item.id}`,
                                        dateAdded: item.dateAdded || 'Recently'
                                    })
                            }["PlayerProvider.useEffect.mapped"]);
                            setLikedTracks(mapped);
                            setLiked(new Set(mapped.map({
                                "PlayerProvider.useEffect": (t)=>t.id
                            }["PlayerProvider.useEffect"])));
                            try {
                                localStorage.setItem("wavex_liked_songs", JSON.stringify(mapped));
                            } catch  {}
                        }
                    }
                }["PlayerProvider.useEffect"]).catch({
                    "PlayerProvider.useEffect": (err)=>console.warn('[WaveX Player] Likes sync notice:', err.message)
                }["PlayerProvider.useEffect"]);
                fetch(`${__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$services$2f$api$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["API_BASE_URL"]}/api/history?userId=${currentUser.uid}`).then({
                    "PlayerProvider.useEffect": (res)=>res.json()
                }["PlayerProvider.useEffect"]).then({
                    "PlayerProvider.useEffect": (data)=>{
                        if (Array.isArray(data)) {
                            setRecentlyPlayed(data);
                        }
                    }
                }["PlayerProvider.useEffect"]).catch({
                    "PlayerProvider.useEffect": (err)=>console.warn('[WaveX Player] History sync notice:', err.message)
                }["PlayerProvider.useEffect"]);
            }
        }
    }["PlayerProvider.useEffect"], [
        currentUser
    ]);
    // ================= 1. YOUTUBE WEB ENGINE INITIALIZATION =================
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useEffect"])({
        "PlayerProvider.useEffect": ()=>{
            if ("TURBOPACK compile-time falsy", 0) //TURBOPACK unreachable
            ;
            const initYouTubePlayer = {
                "PlayerProvider.useEffect.initYouTubePlayer": ()=>{
                    if (!window.YT || !window.YT.Player) return;
                    if (ytPlayerRef.current) return;
                    try {
                        ytPlayerRef.current = new window.YT.Player('wavex-yt-player', {
                            height: '1',
                            width: '1',
                            playerVars: {
                                autoplay: 1,
                                controls: 0,
                                disablekb: 1,
                                fs: 0,
                                playsinline: 1,
                                rel: 0,
                                modestbranding: 1,
                                iv_load_policy: 3,
                                origin: window.location.origin
                            },
                            events: {
                                onReady: {
                                    "PlayerProvider.useEffect.initYouTubePlayer": (event)=>{
                                        console.log('[WaveX Player] Authorized YouTube Web Engine Ready');
                                        if (event.target) {
                                            event.target.setVolume(isMuted ? 0 : volume * 100);
                                            if (isMuted) event.target.mute();
                                        }
                                        if (pendingYtVideoRef.current) {
                                            const { id, track } = pendingYtVideoRef.current;
                                            pendingYtVideoRef.current = null;
                                            playWithYouTubeEngine(id, track);
                                        }
                                    }
                                }["PlayerProvider.useEffect.initYouTubePlayer"],
                                onStateChange: {
                                    "PlayerProvider.useEffect.initYouTubePlayer": (event)=>{
                                        if (activeEngineRef.current !== 'youtube') return;
                                        const state = event.data;
                                        // YT.PlayerState: PLAYING=1, PAUSED=2, BUFFERING=3, ENDED=0, CUED=5
                                        if (state === 1) {
                                            setIsPlaying(true);
                                            setIsBuffering(false);
                                            setHasError(false);
                                        } else if (state === 2) {
                                            setIsPlaying(false);
                                            setIsBuffering(false);
                                        } else if (state === 3) {
                                            setIsBuffering(true);
                                        } else if (state === 0) {
                                            setIsPlaying(false);
                                            handleNextRef.current();
                                        }
                                    }
                                }["PlayerProvider.useEffect.initYouTubePlayer"],
                                onError: {
                                    "PlayerProvider.useEffect.initYouTubePlayer": (event)=>{
                                        if (activeEngineRef.current !== 'youtube') return;
                                        console.warn('[WaveX Player] YouTube Engine Error Code:', event.data);
                                        setIsPlaying(false);
                                        setIsBuffering(false);
                                        setHasError(true);
                                    }
                                }["PlayerProvider.useEffect.initYouTubePlayer"]
                            }
                        });
                    } catch (err) {
                        console.warn('[WaveX Player] YouTube player init notice:', err);
                    }
                }
            }["PlayerProvider.useEffect.initYouTubePlayer"];
            if (!window.YT) {
                const prevOnReady = window.onYouTubeIframeAPIReady;
                window.onYouTubeIframeAPIReady = ({
                    "PlayerProvider.useEffect": ()=>{
                        if (prevOnReady) prevOnReady();
                        initYouTubePlayer();
                    }
                })["PlayerProvider.useEffect"];
                if (!document.getElementById('wavex-yt-iframe-script')) {
                    const tag = document.createElement('script');
                    tag.id = 'wavex-yt-iframe-script';
                    tag.src = 'https://www.youtube.com/iframe_api';
                    document.body.appendChild(tag);
                }
            } else {
                initYouTubePlayer();
            }
            return ({
                "PlayerProvider.useEffect": ()=>{
                    if (ytPlayerRef.current && typeof ytPlayerRef.current.destroy === 'function') {
                        try {
                            ytPlayerRef.current.destroy();
                        } catch  {}
                    }
                }
            })["PlayerProvider.useEffect"];
        }
    }["PlayerProvider.useEffect"], []);
    // Poll progress when YouTube engine is playing
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useEffect"])({
        "PlayerProvider.useEffect": ()=>{
            let interval = null;
            if (isPlaying && activeEngineRef.current === 'youtube') {
                interval = setInterval({
                    "PlayerProvider.useEffect": ()=>{
                        if (ytPlayerRef.current && typeof ytPlayerRef.current.getCurrentTime === 'function') {
                            const cur = ytPlayerRef.current.getCurrentTime() || 0;
                            const dur = ytPlayerRef.current.getDuration() || 0;
                            setProgress(cur);
                            if (dur > 0) {
                                setDuration(dur);
                            }
                        }
                    }
                }["PlayerProvider.useEffect"], 250);
            }
            return ({
                "PlayerProvider.useEffect": ()=>{
                    if (interval) clearInterval(interval);
                }
            })["PlayerProvider.useEffect"];
        }
    }["PlayerProvider.useEffect"], [
        isPlaying
    ]);
    // ================= 2. YOUTUBE ENGINE DISPATCHER =================
    const playWithYouTubeEngine = (videoId, track)=>{
        activeEngineRef.current = 'youtube';
        // Pause and clear HTML5 audio element
        if (audioRef.current) {
            audioRef.current.pause();
            audioRef.current.removeAttribute('src');
            audioRef.current.load();
        }
        if (ytPlayerRef.current && typeof ytPlayerRef.current.loadVideoById === 'function') {
            console.log(`[WaveX Player] Playing via YouTube Web Engine: "${track.title}" (${videoId})`);
            ytPlayerRef.current.loadVideoById({
                videoId: videoId,
                startSeconds: 0
            });
            ytPlayerRef.current.playVideo();
            setDuration(track.duration || 0);
            setIsPlaying(true);
            setIsBuffering(false);
            setHasError(false);
            if (currentUser) {
                fetch(`${__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$services$2f$api$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["API_BASE_URL"]}/api/history`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({
                        userId: currentUser.uid,
                        track
                    })
                }).catch((err)=>console.warn("History sync notice:", err));
            }
        } else {
            console.log(`[WaveX Player] Queuing YouTube engine playback for "${track.title}" (${videoId})`);
            pendingYtVideoRef.current = {
                id: videoId,
                track
            };
            setIsBuffering(true);
        }
    };
    // ================= 3. HTML5 AUDIO ENGINE INITIALIZATION =================
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useEffect"])({
        "PlayerProvider.useEffect": ()=>{
            if ("TURBOPACK compile-time falsy", 0) //TURBOPACK unreachable
            ;
            const audio = new Audio();
            audioRef.current = audio;
            audio.volume = isMuted ? 0 : volume;
            audio.muted = isMuted;
            const onPlay = {
                "PlayerProvider.useEffect.onPlay": ()=>{
                    if (activeEngineRef.current === 'html5') {
                        setIsPlaying(true);
                    }
                }
            }["PlayerProvider.useEffect.onPlay"];
            const onPause = {
                "PlayerProvider.useEffect.onPause": ()=>{
                    if (activeEngineRef.current === 'html5') {
                        setIsPlaying(false);
                    }
                }
            }["PlayerProvider.useEffect.onPause"];
            const onWaiting = {
                "PlayerProvider.useEffect.onWaiting": ()=>{
                    if (activeEngineRef.current === 'html5') {
                        setIsBuffering(true);
                    }
                }
            }["PlayerProvider.useEffect.onWaiting"];
            const onPlaying = {
                "PlayerProvider.useEffect.onPlaying": ()=>{
                    if (activeEngineRef.current === 'html5') {
                        setIsBuffering(false);
                        setHasError(false);
                    }
                }
            }["PlayerProvider.useEffect.onPlaying"];
            const onEnded = {
                "PlayerProvider.useEffect.onEnded": ()=>{
                    if (activeEngineRef.current === 'html5') {
                        setIsPlaying(false);
                        handleNextRef.current();
                    }
                }
            }["PlayerProvider.useEffect.onEnded"];
            const onLoadedMetadata = {
                "PlayerProvider.useEffect.onLoadedMetadata": ()=>{
                    if (activeEngineRef.current === 'html5') {
                        setDuration(audio.duration || 0);
                    }
                }
            }["PlayerProvider.useEffect.onLoadedMetadata"];
            const onTimeUpdate = {
                "PlayerProvider.useEffect.onTimeUpdate": ()=>{
                    if (activeEngineRef.current === 'html5') {
                        setProgress(audio.currentTime);
                    }
                }
            }["PlayerProvider.useEffect.onTimeUpdate"];
            const onError = {
                "PlayerProvider.useEffect.onError": ()=>{
                    if (activeEngineRef.current !== 'html5') return;
                    if (!audio.src || audio.src === '' || audio.src === window.location.href) {
                        return;
                    }
                    console.warn(`[WaveX Player] HTML5 Audio encountered stream error for: ${audio.src}`);
                    // If this track has a valid 11-char YouTube ID, activate the YouTube Web Engine immediately
                    const activeTrack = currentTrackRef.current;
                    const trackId = activeTrack?.id || activeTrack?.trackId;
                    if (trackId && YOUTUBE_ID_REGEX.test(trackId)) {
                        console.log(`[WaveX Player] Seamlessly activating YouTube Web Audio Engine for "${activeTrack?.title || trackId}"`);
                        backendAvailableRef.current = false;
                        playWithYouTubeEngine(trackId, activeTrack);
                        return;
                    }
                    setIsPlaying(false);
                    setIsBuffering(false);
                    setHasError(true);
                }
            }["PlayerProvider.useEffect.onError"];
            audio.addEventListener('play', onPlay);
            audio.addEventListener('pause', onPause);
            audio.addEventListener('waiting', onWaiting);
            audio.addEventListener('playing', onPlaying);
            audio.addEventListener('ended', onEnded);
            audio.addEventListener('loadedmetadata', onLoadedMetadata);
            audio.addEventListener('timeupdate', onTimeUpdate);
            audio.addEventListener('error', onError);
            return ({
                "PlayerProvider.useEffect": ()=>{
                    audio.removeEventListener('play', onPlay);
                    audio.removeEventListener('pause', onPause);
                    audio.removeEventListener('waiting', onWaiting);
                    audio.removeEventListener('playing', onPlaying);
                    audio.removeEventListener('ended', onEnded);
                    audio.removeEventListener('loadedmetadata', onLoadedMetadata);
                    audio.removeEventListener('timeupdate', onTimeUpdate);
                    audio.removeEventListener('error', onError);
                    audio.pause();
                }
            })["PlayerProvider.useEffect"];
        }
    }["PlayerProvider.useEffect"], []);
    // Sync volume and mute changes to both audio engines
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useEffect"])({
        "PlayerProvider.useEffect": ()=>{
            if (audioRef.current) {
                audioRef.current.volume = volume;
                audioRef.current.muted = isMuted;
            }
            if (ytPlayerRef.current && typeof ytPlayerRef.current.setVolume === 'function') {
                ytPlayerRef.current.setVolume(isMuted ? 0 : volume * 100);
                if (isMuted) {
                    ytPlayerRef.current.mute();
                } else {
                    ytPlayerRef.current.unMute();
                }
            }
        }
    }["PlayerProvider.useEffect"], [
        volume,
        isMuted
    ]);
    // ================= 4. PLAYER CONTROLS =================
    const togglePlay = ()=>{
        if (!currentTrack) return;
        if (hasError) {
            playTrack(currentTrack, queue);
            return;
        }
        if (activeEngineRef.current === 'youtube') {
            if (ytPlayerRef.current && typeof ytPlayerRef.current.getPlayerState === 'function') {
                const state = ytPlayerRef.current.getPlayerState();
                if (state === 1) {
                    ytPlayerRef.current.pauseVideo();
                } else {
                    ytPlayerRef.current.playVideo();
                }
            }
            return;
        }
        if (audioRef.current) {
            if (audioRef.current.paused) {
                const playPromise = audioRef.current.play();
                if (playPromise !== undefined) {
                    playPromise.catch((err)=>{
                        if (err.name !== 'AbortError') {
                            console.warn("[WaveX Player] Toggle play error:", err.message || err);
                        }
                    });
                }
            } else {
                audioRef.current.pause();
            }
        }
    };
    const seek = (time)=>{
        if (!Number.isFinite(time)) return;
        if (activeEngineRef.current === 'youtube') {
            if (ytPlayerRef.current && typeof ytPlayerRef.current.seekTo === 'function') {
                ytPlayerRef.current.seekTo(time, true);
                setProgress(time);
            }
            return;
        }
        if (audioRef.current) {
            try {
                audioRef.current.currentTime = Math.max(0, Math.min(time, duration || time));
                setProgress(time);
            } catch (e) {
                console.warn("[WaveX Player] Seek error:", e);
            }
        }
    };
    const playTrack = (track, trackList = [])=>{
        if (!track) return;
        const trackId = track.id || track.trackId;
        if (!trackId) return;
        const normalizedTrack = {
            ...track,
            id: trackId,
            trackId: trackId
        };
        setRecentlyPlayed((prevHistory)=>{
            const remainingHistory = prevHistory.filter((t)=>t.id !== trackId && t.trackId !== trackId);
            return [
                normalizedTrack,
                ...remainingHistory
            ].slice(0, 10);
        });
        setProgress(0);
        setQueue(trackList.length > 0 ? trackList : [
            normalizedTrack
        ]);
        // Check if user is clicking currently playing track to toggle
        if (currentTrack?.id === trackId) {
            if (hasError) {
            // Retry playing
            } else if (isBuffering) {
                return;
            } else {
                togglePlay();
                return;
            }
        }
        setCurrentTrack(normalizedTrack);
        setHasError(false);
        setIsBuffering(true);
        const isYouTubeId = YOUTUBE_ID_REGEX.test(trackId);
        // If backend streaming previously failed or if this is a direct YouTube ID and backend is unavailable,
        // play directly via the YouTube Web Engine
        if (isYouTubeId && !backendAvailableRef.current) {
            playWithYouTubeEngine(trackId, normalizedTrack);
            return;
        }
        // Attempt HTML5 streaming
        activeEngineRef.current = 'html5';
        if (ytPlayerRef.current && typeof ytPlayerRef.current.pauseVideo === 'function') {
            try {
                ytPlayerRef.current.pauseVideo();
            } catch  {}
        }
        if (audioRef.current) {
            const streamUrl = `/api/stream?videoId=${encodeURIComponent(trackId)}`;
            const requestId = ++playRequestIdRef.current;
            let effectiveVolume = volume;
            if (volume <= 0.01 && !isMuted) {
                effectiveVolume = 1;
                setVolume(1);
            }
            audioRef.current.src = streamUrl;
            audioRef.current.volume = isMuted ? 0 : effectiveVolume;
            audioRef.current.muted = isMuted;
            audioRef.current.load();
            setDuration(normalizedTrack.duration || 0);
            const playPromise = audioRef.current.play();
            if (playPromise !== undefined) {
                playPromise.then(()=>{
                    if (requestId !== playRequestIdRef.current) return;
                    console.log("[WaveX Player] Play started successfully:", normalizedTrack.title);
                    setIsPlaying(true);
                    setIsBuffering(false);
                    setHasError(false);
                    if (currentUser) {
                        fetch(`${__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$services$2f$api$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["API_BASE_URL"]}/api/history`, {
                            method: 'POST',
                            headers: {
                                'Content-Type': 'application/json'
                            },
                            body: JSON.stringify({
                                userId: currentUser.uid,
                                track: normalizedTrack
                            })
                        }).catch((err)=>console.warn("History sync failed", err));
                    }
                }).catch((err)=>{
                    if (requestId !== playRequestIdRef.current) return;
                    if (err.name === 'AbortError') return;
                    console.warn(`[WaveX Player] HTML5 play rejected for "${normalizedTrack.title}". Checking YouTube Engine...`);
                    if (isYouTubeId) {
                        backendAvailableRef.current = false;
                        playWithYouTubeEngine(trackId, normalizedTrack);
                    } else {
                        setIsPlaying(false);
                        setIsBuffering(false);
                        setHasError(true);
                    }
                });
            }
        }
    };
    const handleNext = async ()=>{
        if (!queue.length) return;
        let nextIndex = queue.findIndex((t)=>t.id === currentTrack?.id);
        if (shuffle) {
            nextIndex = Math.floor(Math.random() * queue.length);
        } else {
            nextIndex = nextIndex + 1;
        }
        if (nextIndex >= queue.length) {
            if (repeat === "all") {
                nextIndex = 0;
            } else if (currentTrack) {
                const existing = new Set(queue.map((t)=>t.id));
                const seedArtist = (currentTrack.artist || "").split(/,|•|&|ft\.|feat\./i)[0].trim();
                const query = seedArtist ? `${seedArtist} hits` : currentTrack.title;
                try {
                    const found = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$services$2f$api$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["searchTracks"])(query);
                    let fresh = found.filter((t)=>!existing.has(t.id)).slice(0, 6);
                    if (fresh.length === 0) fresh = __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$mediaAssets$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["CORE_TRACKS"].filter((t)=>!existing.has(t.id));
                    if (fresh.length > 0) {
                        playTrack(fresh[0], [
                            ...queue,
                            ...fresh
                        ]);
                        return;
                    }
                } catch  {
                    const fallback = __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$mediaAssets$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["CORE_TRACKS"].filter((t)=>!existing.has(t.id));
                    if (fallback.length > 0) {
                        playTrack(fallback[0], [
                            ...queue,
                            ...fallback
                        ]);
                        return;
                    }
                }
                return;
            } else {
                return;
            }
        }
        playTrack(queue[nextIndex], queue);
    };
    const setSleepTimer = (minutes)=>{
        if (!minutes || minutes <= 0) {
            setSleepTimerRemaining(null);
            setVolume(preFadeVolumeRef.current || 1);
            return;
        }
        preFadeVolumeRef.current = volume || 1;
        setSleepTimerRemaining(Math.round(minutes * 60));
    };
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useEffect"])({
        "PlayerProvider.useEffect": ()=>{
            if (sleepTimerRemaining === null) return;
            const timer = setInterval({
                "PlayerProvider.useEffect.timer": ()=>{
                    setSleepTimerRemaining({
                        "PlayerProvider.useEffect.timer": (prev)=>{
                            if (prev === null) return null;
                            const next = prev - 1;
                            if (next <= 0) {
                                if (isPlaying) togglePlay();
                                setVolume(preFadeVolumeRef.current || 1);
                                return null;
                            }
                            if (next <= 30) {
                                setVolume(Math.max(0.02, (preFadeVolumeRef.current || 1) * (next / 30)));
                            }
                            return next;
                        }
                    }["PlayerProvider.useEffect.timer"]);
                }
            }["PlayerProvider.useEffect.timer"], 1000);
            return ({
                "PlayerProvider.useEffect": ()=>clearInterval(timer)
            })["PlayerProvider.useEffect"];
        }
    }["PlayerProvider.useEffect"], [
        sleepTimerRemaining !== null
    ]);
    const playNextInQueue = (track)=>{
        if (!currentTrack) {
            playTrack(track);
            return;
        }
        if (track.id === currentTrack.id) return;
        setQueue((prev)=>{
            const cleaned = prev.filter((t)=>t.id !== track.id);
            const curIdx = cleaned.findIndex((t)=>t.id === currentTrack.id);
            const next = [
                ...cleaned
            ];
            next.splice(curIdx >= 0 ? curIdx + 1 : 0, 0, track);
            return next;
        });
        showPrompt(`Queued "${track.title}" next`, "success");
    };
    const moveQueueItem = (fromIndex, toIndex)=>{
        setQueue((prev)=>{
            if (fromIndex < 0 || toIndex < 0 || fromIndex >= prev.length || toIndex >= prev.length || fromIndex === toIndex) {
                return prev;
            }
            const next = [
                ...prev
            ];
            const [item] = next.splice(fromIndex, 1);
            next.splice(toIndex, 0, item);
            return next;
        });
    };
    const removeFromQueue = (trackId)=>{
        setQueue((prev)=>prev.filter((t)=>t.id !== trackId));
    };
    const handlePrev = ()=>{
        if (!queue.length) return;
        let prevIndex = queue.findIndex((t)=>t.id === currentTrack?.id) - 1;
        if (prevIndex < 0) prevIndex = 0;
        playTrack(queue[prevIndex], queue);
    };
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useEffect"])({
        "PlayerProvider.useEffect": ()=>{
            handleNextRef.current = handleNext;
        }
    }["PlayerProvider.useEffect"]);
    const toggleLike = (track)=>{
        if (!track) return;
        const trackId = track.id || track.trackId;
        if (!trackId) return;
        const normalizedTrack = {
            ...track,
            id: trackId,
            trackId: trackId,
            cover: track.cover || (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$mediaAssets$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["getFallbackCover"])(trackId),
            dateAdded: track.dateAdded || 'Just now',
            album: track.album || 'Single'
        };
        const isCurrentlyLiked = liked.has(trackId);
        // 1. Immediately update fast O(1) set
        setLiked((prev)=>{
            const next = new Set(prev);
            if (isCurrentlyLiked) {
                next.delete(trackId);
            } else {
                next.add(trackId);
            }
            return next;
        });
        // 2. Immediately update full liked tracks playlist and persist locally
        setLikedTracks((prev)=>{
            let next;
            if (isCurrentlyLiked) {
                next = prev.filter((t)=>(t.id || t.trackId) !== trackId);
            } else {
                next = [
                    normalizedTrack,
                    ...prev.filter((t)=>(t.id || t.trackId) !== trackId)
                ];
            }
            try {
                localStorage.setItem("wavex_liked_songs", JSON.stringify(next));
            } catch  {}
            return next;
        });
        // 3. User feedback notification toast
        if (isCurrentlyLiked) {
            showPrompt(`Removed "${track.title}" from Liked Songs`, 'info');
        } else {
            showPrompt(`Added "${track.title}" to Liked Songs`, 'success');
        }
        // 4. Background DB synchronization when signed in
        if (currentUser) {
            if (isCurrentlyLiked) {
                fetch(`${__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$services$2f$api$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["API_BASE_URL"]}/api/likes/${trackId}?userId=${currentUser.uid}`, {
                    method: 'DELETE'
                }).catch((err)=>console.warn('Delete like sync notice:', err.message));
            } else {
                fetch(`${__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$services$2f$api$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["API_BASE_URL"]}/api/likes`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({
                        userId: currentUser.uid,
                        track: normalizedTrack
                    })
                }).catch((err)=>console.warn('Add like sync notice:', err.message));
            }
        }
    };
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(PlayerContext.Provider, {
        value: {
            currentTrack,
            queue,
            isPlaying,
            togglePlay,
            playTrack,
            progress,
            duration,
            seek,
            shuffle,
            setShuffle,
            repeat,
            setRepeat,
            sleepTimerRemaining,
            setSleepTimer,
            playNextInQueue,
            moveQueueItem,
            removeFromQueue,
            liked,
            likedTracks,
            toggleLike,
            recentlyPlayed,
            playNext: handleNext,
            playPrev: handlePrev,
            isBuffering,
            hasError,
            volume,
            setVolume,
            isMuted,
            setIsMuted
        },
        children: [
            children,
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                id: "wavex-yt-host",
                "aria-hidden": "true",
                style: {
                    position: 'fixed',
                    bottom: -9999,
                    right: -9999,
                    width: 1,
                    height: 1,
                    opacity: 0,
                    pointerEvents: 'none',
                    zIndex: -1
                },
                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                    id: "wavex-yt-player"
                }, void 0, false, {
                    fileName: "[project]/src/context/PlayerContext.tsx",
                    lineNumber: 824,
                    columnNumber: 9
                }, ("TURBOPACK compile-time value", void 0))
            }, void 0, false, {
                fileName: "[project]/src/context/PlayerContext.tsx",
                lineNumber: 810,
                columnNumber: 7
            }, ("TURBOPACK compile-time value", void 0))
        ]
    }, void 0, true, {
        fileName: "[project]/src/context/PlayerContext.tsx",
        lineNumber: 775,
        columnNumber: 5
    }, ("TURBOPACK compile-time value", void 0));
};
_s(PlayerProvider, "k8CbgDl/OgvGfZGcAXuoVoqFA/Y=", false, function() {
    return [
        __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$context$2f$AuthContext$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useAuth"],
        __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$context$2f$NotificationContext$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useNotification"]
    ];
});
_c = PlayerProvider;
const usePlayer = ()=>{
    _s1();
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useContext"])(PlayerContext);
};
_s1(usePlayer, "gDsCjeeItUuvgOWf1v4qoK9RF6k=");
var _c;
__turbopack_context__.k.register(_c, "PlayerProvider");
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),"[project]/src/context/PlaylistContext.tsx [app-client] (ecmascript)",((__turbopack_context__) => {


__turbopack_context__.s([
    "PlaylistProvider",
    ()=>PlaylistProvider,
    "usePlaylists",
    ()=>usePlaylists
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/jsx-dev-runtime.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/index.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$context$2f$AuthContext$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/context/AuthContext.tsx [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$context$2f$NotificationContext$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/context/NotificationContext.tsx [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$services$2f$api$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/services/api.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$mediaAssets$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/mediaAssets.ts [app-client] (ecmascript)");
;
var _s = __turbopack_context__.k.signature(), _s1 = __turbopack_context__.k.signature();
"use client";
;
;
;
;
;
const PlaylistContext = /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["createContext"])({
    customPlaylists: [],
    downloadedTracks: [],
    loading: true,
    addTrack: async ()=>{},
    createPlaylist: async ()=>undefined,
    deletePlaylist: async ()=>{},
    addDownload: async ()=>{},
    removeDownload: async ()=>{}
});
function usePlaylists() {
    _s();
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useContext"])(PlaylistContext);
}
_s(usePlaylists, "gDsCjeeItUuvgOWf1v4qoK9RF6k=");
function PlaylistProvider({ children }) {
    _s1();
    const { currentUser } = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$context$2f$AuthContext$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useAuth"])();
    const { showPrompt } = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$context$2f$NotificationContext$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useNotification"])();
    const [customPlaylists, setCustomPlaylists] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])([]);
    const [downloadedTracks, setDownloadedTracks] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])({
        "PlaylistProvider.useState": ()=>{
            if ("TURBOPACK compile-time truthy", 1) {
                try {
                    const saved = localStorage.getItem("wavex_downloads");
                    if (saved) {
                        const parsed = JSON.parse(saved);
                        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
                    }
                } catch  {}
            }
            return __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$mediaAssets$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["CORE_TRACKS"].slice(0, 4);
        }
    }["PlaylistProvider.useState"]);
    const [loading, setLoading] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(true);
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useEffect"])({
        "PlaylistProvider.useEffect": ()=>{
            try {
                if (downloadedTracks.length > 0) {
                    localStorage.setItem("wavex_downloads", JSON.stringify(downloadedTracks));
                }
            } catch  {}
        }
    }["PlaylistProvider.useEffect"], [
        downloadedTracks
    ]);
    const fetchPlaylists = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "PlaylistProvider.useCallback[fetchPlaylists]": async ()=>{
            if (!currentUser) {
                setCustomPlaylists([]);
                setLoading(false);
                return;
            }
            setLoading(true);
            try {
                const [plRes, dlRes] = await Promise.all([
                    fetch(`${__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$services$2f$api$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["API_BASE_URL"]}/api/playlists?userId=${currentUser.uid}`),
                    fetch(`${__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$services$2f$api$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["API_BASE_URL"]}/api/downloads?userId=${currentUser.uid}`)
                ]);
                const plData = await plRes.json();
                const dlData = await dlRes.json();
                setCustomPlaylists(Array.isArray(plData) ? plData : []);
                if (Array.isArray(dlData) && dlData.length > 0) {
                    setDownloadedTracks(dlData.map({
                        "PlaylistProvider.useCallback[fetchPlaylists]": (t)=>({
                                ...t,
                                id: t.trackId || t.id,
                                src: t.src?.startsWith('blob:') ? '' : t.src || ''
                            })
                    }["PlaylistProvider.useCallback[fetchPlaylists]"]));
                }
            } catch (err) {
                console.error("Data Sync Error:", err);
                showPrompt("Failed to sync data with cloud.", "error");
            } finally{
                setLoading(false);
            }
        }
    }["PlaylistProvider.useCallback[fetchPlaylists]"], [
        currentUser,
        showPrompt
    ]);
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useEffect"])({
        "PlaylistProvider.useEffect": ()=>{
            fetchPlaylists();
        }
    }["PlaylistProvider.useEffect"], [
        fetchPlaylists
    ]);
    const addTrack = async (playlistId, track)=>{
        try {
            const res = await fetch(`${__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$services$2f$api$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["API_BASE_URL"]}/api/playlists/${playlistId}/tracks`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    track
                })
            });
            if (!res.ok) throw new Error("Failed");
            await fetchPlaylists();
            showPrompt("Added to playlist!", "success");
        } catch (err) {
            console.error(err);
            showPrompt("Failed to add track.", "error");
            throw err;
        }
    };
    const createPlaylist = async (name)=>{
        if (!currentUser) return;
        try {
            const res = await fetch(`${__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$services$2f$api$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["API_BASE_URL"]}/api/playlists`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    userId: currentUser.uid,
                    name
                })
            });
            if (!res.ok) throw new Error("Failed");
            const newPl = await res.json();
            await fetchPlaylists();
            showPrompt(`Playlist "${name}" created!`, "success");
            return newPl;
        } catch (err) {
            console.error(err);
            showPrompt("Failed to create playlist.", "error");
            throw err;
        }
    };
    const deletePlaylist = async (playlistId)=>{
        try {
            const res = await fetch(`${__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$services$2f$api$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["API_BASE_URL"]}/api/playlists/${playlistId}`, {
                method: 'DELETE'
            });
            if (!res.ok) throw new Error("Failed");
            await fetchPlaylists();
            showPrompt("Playlist deleted.", "success");
        } catch (err) {
            console.error(err);
            showPrompt("Failed to delete playlist.", "error");
            throw err;
        }
    };
    const addDownload = async (track)=>{
        if (!downloadedTracks.find((t)=>t.id === track.id)) {
            setDownloadedTracks((prev)=>[
                    track,
                    ...prev
                ]);
            if (currentUser) {
                fetch(`${__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$services$2f$api$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["API_BASE_URL"]}/api/downloads`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({
                        userId: currentUser.uid,
                        track
                    })
                }).catch(console.error);
            }
        }
    };
    const removeDownload = async (trackId)=>{
        setDownloadedTracks((prev)=>prev.filter((t)=>t.id !== trackId));
        if (currentUser) {
            fetch(`${__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$services$2f$api$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["API_BASE_URL"]}/api/downloads/${trackId}?userId=${currentUser.uid}`, {
                method: 'DELETE'
            }).catch(console.error);
        }
    };
    const value = {
        customPlaylists,
        downloadedTracks,
        loading,
        addTrack,
        createPlaylist,
        deletePlaylist,
        addDownload,
        removeDownload
    };
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(PlaylistContext.Provider, {
        value: value,
        children: children
    }, void 0, false, {
        fileName: "[project]/src/context/PlaylistContext.tsx",
        lineNumber: 184,
        columnNumber: 5
    }, this);
}
_s1(PlaylistProvider, "8lBb0d44Dbd2yBB7y9+l6IKG9mY=", false, function() {
    return [
        __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$context$2f$AuthContext$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useAuth"],
        __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$context$2f$NotificationContext$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useNotification"]
    ];
});
_c = PlaylistProvider;
var _c;
__turbopack_context__.k.register(_c, "PlaylistProvider");
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),"[project]/src/context/ThemeContext.tsx [app-client] (ecmascript)",((__turbopack_context__) => {


__turbopack_context__.s([
    "ThemeProvider",
    ()=>ThemeProvider,
    "useTheme",
    ()=>useTheme
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/jsx-dev-runtime.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/index.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$theme$2f$tokens$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/theme/tokens.ts [app-client] (ecmascript)");
;
var _s = __turbopack_context__.k.signature(), _s1 = __turbopack_context__.k.signature();
"use client";
;
;
const ThemeContext = /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["createContext"])({
    mode: 'light',
    isDark: false,
    colors: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$theme$2f$tokens$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["LIGHT_THEME"],
    toggleTheme: ()=>{}
});
const useTheme = ()=>{
    _s();
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useContext"])(ThemeContext);
};
_s(useTheme, "gDsCjeeItUuvgOWf1v4qoK9RF6k=");
function ThemeProvider({ children }) {
    _s1();
    const [mode, setMode] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])('light');
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useEffect"])({
        "ThemeProvider.useEffect": ()=>{
            try {
                const saved = localStorage.getItem('wavex_web_theme_mode');
                if (saved === 'dark' || saved === 'light') setMode(saved);
            } catch  {}
        }
    }["ThemeProvider.useEffect"], []);
    const toggleTheme = ()=>{
        setMode((prev)=>{
            const next = prev === 'dark' ? 'light' : 'dark';
            try {
                localStorage.setItem('wavex_web_theme_mode', next);
            } catch  {}
            return next;
        });
    };
    const isDark = mode === 'dark';
    const colors = isDark ? __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$theme$2f$tokens$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["DARK_THEME"] : __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$theme$2f$tokens$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["LIGHT_THEME"];
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(ThemeContext.Provider, {
        value: {
            mode,
            isDark,
            colors,
            toggleTheme
        },
        children: children
    }, void 0, false, {
        fileName: "[project]/src/context/ThemeContext.tsx",
        lineNumber: 46,
        columnNumber: 5
    }, this);
}
_s1(ThemeProvider, "o4hAr8T+R3XwopogBsmnZq5wWXk=");
_c = ThemeProvider;
var _c;
__turbopack_context__.k.register(_c, "ThemeProvider");
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),"[project]/src/lib/mediaAssets.ts [app-client] (ecmascript)",((__turbopack_context__) => {


__turbopack_context__.s([
    "ARTIST_PHOTOS",
    ()=>ARTIST_PHOTOS,
    "CORE_TRACKS",
    ()=>CORE_TRACKS,
    "COVERS",
    ()=>COVERS,
    "FEATURED_TRACK",
    ()=>FEATURED_TRACK,
    "POPULAR_ARTISTS_LIST",
    ()=>POPULAR_ARTISTS_LIST,
    "getFallbackCover",
    ()=>getFallbackCover
]);
const COVERS = {
    illuminati: 'https://i.scdn.co/image/ab67616d0000b273b54cdfbfaa828674ffecd12c',
    aaveshamSoundtrack: 'https://c.saavncdn.com/202/Aavesham-Original-Motion-Picture-Soundtrack-Malayalam-2024-20250910150630-500x500.jpg',
    blindingLights: 'https://upload.wikimedia.org/wikipedia/en/c/c1/The_Weeknd_-_After_Hours.png',
    starboy: 'https://upload.wikimedia.org/wikipedia/en/3/39/The_Weeknd_-_Starboy.png',
    shapeOfYou: 'https://upload.wikimedia.org/wikipedia/en/4/45/Divide_cover.png',
    thinkingOutLoud: 'https://upload.wikimedia.org/wikipedia/en/a/ad/X_cover.png',
    forAReason: 'https://c.saavncdn.com/505/Street-Dreams-Hindi-2024-20240220085345-500x500.jpg',
    wavy: 'https://c.saavncdn.com/178/Wavy-Punjabi-2024-20250523044332-500x500.jpg',
    snowfall: 'https://upload.wikimedia.org/wikipedia/en/e/e1/%C3%98neheart_-_Snowfall.jpg'
};
const ARTIST_PHOTOS = {
    theWeeknd: 'https://c.saavncdn.com/artists/The_Weeknd_500x500.jpg',
    sushinShyam: 'https://c.saavncdn.com/artists/Sushin_Shyam_002_20250707125538_500x500.jpg',
    edSheeran: 'https://c.saavncdn.com/artists/Ed_Sheeran_500x500.jpg',
    karanAujla: 'https://c.saavncdn.com/artists/Karan_Aujla_005_20260925061936_500x500.jpg',
    travisScott: 'https://c.saavncdn.com/artists/Travis_Scott_20190823072138_500x500.jpg',
    metroBoomin: 'https://c.saavncdn.com/artists/Metro_Boomin_001_20250806083028_500x500.jpg'
};
const FEATURED_TRACK = {
    id: 'S1jo8K4kDJc',
    title: 'Illuminati (From "Aavesham")',
    artist: 'Sushin Shyam • Dabzee • Vinayak Sasikumar',
    album: 'Aavesham (Original Motion Picture Soundtrack)',
    duration: 213,
    cover: COVERS.illuminati,
    src: '/api/stream?videoId=S1jo8K4kDJc'
};
const POPULAR_ARTISTS_LIST = [
    {
        name: 'The Weeknd',
        sub: '105M listeners',
        img: ARTIST_PHOTOS.theWeeknd
    },
    {
        name: 'Sushin Shyam',
        sub: 'Trending Now',
        subColor: 'var(--wx-cyan)',
        img: ARTIST_PHOTOS.sushinShyam
    },
    {
        name: 'Ed Sheeran',
        sub: 'Pop Icon',
        img: ARTIST_PHOTOS.edSheeran
    },
    {
        name: 'Karan Aujla',
        sub: 'Punjabi Wave',
        img: ARTIST_PHOTOS.karanAujla
    },
    {
        name: 'Travis Scott',
        sub: 'Utopia',
        img: ARTIST_PHOTOS.travisScott
    },
    {
        name: 'Metro Boomin',
        sub: 'Producer',
        img: ARTIST_PHOTOS.metroBoomin
    }
];
const CORE_TRACKS = [
    {
        id: 'S1jo8K4kDJc',
        title: 'Illuminati (From "Aavesham")',
        artist: 'Sushin Shyam, Dabzee',
        album: 'Aavesham OST',
        dateAdded: 'Yesterday',
        duration: 213,
        cover: COVERS.illuminati,
        src: '/api/stream?videoId=S1jo8K4kDJc'
    },
    {
        id: 'J7p4bzqLvCw',
        title: 'Blinding Lights',
        artist: 'The Weeknd',
        album: 'After Hours',
        dateAdded: '3 days ago',
        duration: 202,
        cover: COVERS.blindingLights,
        src: '/api/stream?videoId=J7p4bzqLvCw'
    },
    {
        id: '3_g2un5M350',
        title: 'Starboy',
        artist: 'The Weeknd ft. Daft Punk',
        album: 'Starboy',
        dateAdded: '2 weeks ago',
        duration: 231,
        cover: COVERS.starboy,
        src: '/api/stream?videoId=3_g2un5M350'
    },
    {
        id: 'xTvyyoF_LZY',
        title: 'Shape of You',
        artist: 'Ed Sheeran',
        album: '÷ (Divide)',
        dateAdded: '1 week ago',
        duration: 234,
        cover: COVERS.shapeOfYou,
        src: '/api/stream?videoId=xTvyyoF_LZY'
    },
    {
        id: 'fdz_cabS9BU',
        title: 'Thinking Out Loud',
        artist: 'Ed Sheeran',
        album: 'x (Multiply)',
        dateAdded: 'Oct 5',
        duration: 282,
        cover: COVERS.thinkingOutLoud,
        src: '/api/stream?videoId=fdz_cabS9BU'
    },
    {
        id: 'cWIGUPQqnSk',
        title: 'For A Reason',
        artist: 'Karan Aujla',
        album: 'Street Dreams',
        dateAdded: 'Oct 12',
        duration: 180,
        cover: COVERS.forAReason,
        src: '/api/stream?videoId=cWIGUPQqnSk'
    },
    {
        id: 'qlOwSBYKD6g',
        title: 'Wavy',
        artist: 'Karan Aujla',
        album: 'Four Me',
        dateAdded: 'Oct 8',
        duration: 184,
        cover: COVERS.wavy,
        src: '/api/stream?videoId=qlOwSBYKD6g'
    },
    {
        id: 'OtLcqr3RQJY',
        title: 'Snowfall',
        artist: 'Oneheart, reidenshi',
        album: 'Snowfall EP',
        dateAdded: 'Sep 28',
        duration: 122,
        cover: COVERS.snowfall,
        src: '/api/stream?videoId=OtLcqr3RQJY'
    }
];
function getFallbackCover(videoId) {
    if (videoId && videoId.length === 11) {
        return `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`;
    }
    return COVERS.illuminati;
}
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),"[project]/src/services/api.ts [app-client] (ecmascript)",((__turbopack_context__) => {


__turbopack_context__.s([
    "API_BASE_URL",
    ()=>API_BASE_URL,
    "FALLBACK_TRACKS",
    ()=>FALLBACK_TRACKS,
    "PLAYLISTS",
    ()=>PLAYLISTS,
    "createWaveRoom",
    ()=>createWaveRoom,
    "fetchFeaturedTracks",
    ()=>fetchFeaturedTracks,
    "fetchLyrics",
    ()=>fetchLyrics,
    "fetchTracksByIds",
    ()=>fetchTracksByIds,
    "fetchWaveRoom",
    ()=>fetchWaveRoom,
    "getDefaultTracks",
    ()=>getDefaultTracks,
    "joinWaveRoom",
    ()=>joinWaveRoom,
    "leaveWaveRoom",
    ()=>leaveWaveRoom,
    "searchSongs",
    ()=>searchSongs,
    "searchTracks",
    ()=>searchTracks,
    "sendRoomReaction",
    ()=>sendRoomReaction,
    "syncWaveRoom",
    ()=>syncWaveRoom
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$build$2f$polyfills$2f$process$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = /*#__PURE__*/ __turbopack_context__.i("[project]/node_modules/next/dist/build/polyfills/process.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$mediaAssets$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/mediaAssets.ts [app-client] (ecmascript)");
;
const API_BASE_URL = ("TURBOPACK compile-time truthy", 1) ? __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$build$2f$polyfills$2f$process$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"].env.NEXT_PUBLIC_API_URL || '' : "TURBOPACK unreachable";
const YT_API = `${API_BASE_URL}/api/search`;
const searchTracks = async (query)=>{
    if (!query) return [];
    const requestUrl = `${YT_API}?q=${encodeURIComponent(query)}`;
    const requestOptions = {
        method: 'GET'
    };
    try {
        const response = await fetch(requestUrl, requestOptions);
        if (!response.ok) {
            throw new Error(`HTTP Error: ${response.status} ${response.statusText}`);
        }
        const data = await response.json();
        return data;
    } catch (err) {
        console.error('Search request failed:', err);
        throw err;
    }
};
const searchSongs = searchTracks;
const FALLBACK_TRACKS = __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$mediaAssets$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["CORE_TRACKS"];
const fetchFeaturedTracks = async ()=>{
    try {
        const tracks = await searchTracks("trending songs india");
        if (tracks && tracks.length > 0) return tracks;
    } catch (err) {
        console.error(err);
    }
    return FALLBACK_TRACKS;
};
const getDefaultTracks = async ()=>{
    try {
        const tracks = await searchTracks("top hits 2024");
        if (tracks && tracks.length > 0) return tracks;
    } catch (err) {
        console.error(err);
    }
    return FALLBACK_TRACKS;
};
const fetchTracksByIds = async (ids = [])=>{
    if (!ids || ids.length === 0) return [];
    try {
        const promises = ids.map((id)=>fetch(`${API_BASE_URL}/api/track?id=${id}`).then((res)=>res.ok ? res.json() : null));
        const results = await Promise.all(promises);
        return results.filter((track)=>track !== null);
    } catch (err) {
        console.error("Failed to fetch tracks by IDs:", err);
        return [];
    }
};
const PLAYLISTS = [
    {
        id: "trending",
        name: "Trending Now",
        songs: FALLBACK_TRACKS
    },
    {
        id: "top",
        name: "Top Hits",
        songs: FALLBACK_TRACKS
    }
];
const fetchLyrics = async (title, artist)=>{
    if (!title) return `[00:00.00] No lyrics found.`;
    try {
        const cleanTitle = title.replace(/\(.*?\)|\[.*?\]|(official.*)/gi, '').trim();
        const cleanArtist = artist ? artist.split(',')[0].trim() : '';
        const res = await fetch(`https://lrclib.net/api/search?track_name=${encodeURIComponent(cleanTitle)}&artist_name=${encodeURIComponent(cleanArtist)}`);
        const data = await res.json();
        if (data && data.length > 0) {
            const synced = data.find((d)=>d.syncedLyrics);
            if (synced) return synced.syncedLyrics;
            if (data[0].plainLyrics) {
                return `[00:00.00] (Lyrics are not synced)\n` + data[0].plainLyrics.split('\n').map((line, i)=>`[00:0${i % 9 + 1}.00] ${line}`).join('\n');
            }
        }
    } catch (err) {
        console.error("Lyrics fetch failed:", err);
    }
    return `[00:00.00] No lyrics available for "${title}".`;
};
async function fetchWaveRoomJson(path, init) {
    const res = await fetch(`${API_BASE_URL}${path}`, {
        ...init,
        headers: {
            'Content-Type': 'application/json',
            ...init?.headers || {}
        }
    });
    if (!res.ok) {
        const text = await res.text().catch(()=>'');
        throw new Error(text || `HTTP ${res.status}`);
    }
    return await res.json();
}
async function createWaveRoom(payload) {
    return fetchWaveRoomJson('/api/rooms/create', {
        method: 'POST',
        body: JSON.stringify(payload)
    });
}
async function joinWaveRoom(payload) {
    return fetchWaveRoomJson('/api/rooms/join', {
        method: 'POST',
        body: JSON.stringify(payload)
    });
}
async function fetchWaveRoom(code, user) {
    const q = `userId=${encodeURIComponent(user.userId)}&userName=${encodeURIComponent(user.userName)}&avatar=${encodeURIComponent(user.avatar || '')}`;
    return fetchWaveRoomJson(`/api/rooms/${encodeURIComponent(code)}?${q}`);
}
async function syncWaveRoom(code, payload) {
    return fetchWaveRoomJson(`/api/rooms/${encodeURIComponent(code)}/sync`, {
        method: 'POST',
        body: JSON.stringify(payload)
    });
}
async function sendRoomReaction(code, payload) {
    await fetchWaveRoomJson(`/api/rooms/${encodeURIComponent(code)}/react`, {
        method: 'POST',
        body: JSON.stringify(payload)
    });
}
async function leaveWaveRoom(code, userId) {
    await fetchWaveRoomJson(`/api/rooms/${encodeURIComponent(code)}/leave`, {
        method: 'POST',
        body: JSON.stringify({
            userId
        })
    });
}
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),"[project]/src/services/firebase.ts [app-client] (ecmascript)",((__turbopack_context__) => {


__turbopack_context__.s([
    "auth",
    ()=>auth,
    "googleProvider",
    ()=>googleProvider,
    "loginWithGoogle",
    ()=>loginWithGoogle,
    "logoutUser",
    ()=>logoutUser
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$build$2f$polyfills$2f$process$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = /*#__PURE__*/ __turbopack_context__.i("[project]/node_modules/next/dist/build/polyfills/process.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$firebase$2f$app$2f$dist$2f$esm$2f$index$2e$esm$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$locals$3e$__ = __turbopack_context__.i("[project]/node_modules/firebase/app/dist/esm/index.esm.js [app-client] (ecmascript) <locals>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$app$2f$dist$2f$esm$2f$index$2e$esm$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$locals$3e$__ = __turbopack_context__.i("[project]/node_modules/@firebase/app/dist/esm/index.esm.js [app-client] (ecmascript) <locals>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$firebase$2f$auth$2f$dist$2f$esm$2f$index$2e$esm$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$locals$3e$__ = __turbopack_context__.i("[project]/node_modules/firebase/auth/dist/esm/index.esm.js [app-client] (ecmascript) <locals>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$auth$2f$dist$2f$esm$2f$index$2d$dfb5c973$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__p__as__getAuth$3e$__ = __turbopack_context__.i("[project]/node_modules/@firebase/auth/dist/esm/index-dfb5c973.js [app-client] (ecmascript) <export p as getAuth>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$auth$2f$dist$2f$esm$2f$index$2d$dfb5c973$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__Y__as__GoogleAuthProvider$3e$__ = __turbopack_context__.i("[project]/node_modules/@firebase/auth/dist/esm/index-dfb5c973.js [app-client] (ecmascript) <export Y as GoogleAuthProvider>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$auth$2f$dist$2f$esm$2f$index$2d$dfb5c973$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__d__as__signInWithPopup$3e$__ = __turbopack_context__.i("[project]/node_modules/@firebase/auth/dist/esm/index-dfb5c973.js [app-client] (ecmascript) <export d as signInWithPopup>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$auth$2f$dist$2f$esm$2f$index$2d$dfb5c973$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__D__as__signOut$3e$__ = __turbopack_context__.i("[project]/node_modules/@firebase/auth/dist/esm/index-dfb5c973.js [app-client] (ecmascript) <export D as signOut>");
;
;
const firebaseConfig = {
    apiKey: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$build$2f$polyfills$2f$process$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"].env.NEXT_PUBLIC_FIREBASE_API_KEY || "AIzaSyBEWkp2f2r_Bvv9cHgY_hoB7OvuzFya82c",
    authDomain: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$build$2f$polyfills$2f$process$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"].env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN || "wavex-new.firebaseapp.com",
    projectId: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$build$2f$polyfills$2f$process$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"].env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || "wavex-new",
    storageBucket: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$build$2f$polyfills$2f$process$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"].env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET || "wavex-new.firebasestorage.app",
    messagingSenderId: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$build$2f$polyfills$2f$process$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"].env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID || "436498550744",
    appId: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$build$2f$polyfills$2f$process$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"].env.NEXT_PUBLIC_FIREBASE_APP_ID || "1:436498550744:web:123177db56c9bd528eacad",
    measurementId: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$build$2f$polyfills$2f$process$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"].env.NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID || "G-9ZE4M5T2TX"
};
const app = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$app$2f$dist$2f$esm$2f$index$2e$esm$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$locals$3e$__["getApps"])().length > 0 ? (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$app$2f$dist$2f$esm$2f$index$2e$esm$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$locals$3e$__["getApp"])() : (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$app$2f$dist$2f$esm$2f$index$2e$esm$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$locals$3e$__["initializeApp"])(firebaseConfig);
const auth = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$auth$2f$dist$2f$esm$2f$index$2d$dfb5c973$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__p__as__getAuth$3e$__["getAuth"])(app);
const googleProvider = new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$auth$2f$dist$2f$esm$2f$index$2d$dfb5c973$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__Y__as__GoogleAuthProvider$3e$__["GoogleAuthProvider"]();
const loginWithGoogle = async ()=>{
    const result = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$auth$2f$dist$2f$esm$2f$index$2d$dfb5c973$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__d__as__signInWithPopup$3e$__["signInWithPopup"])(auth, googleProvider);
    return result.user;
};
const logoutUser = ()=>(0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$auth$2f$dist$2f$esm$2f$index$2d$dfb5c973$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__D__as__signOut$3e$__["signOut"])(auth);
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),"[project]/src/theme/tokens.ts [app-client] (ecmascript)",((__turbopack_context__) => {


__turbopack_context__.s([
    "DARK_THEME",
    ()=>DARK_THEME,
    "LIGHT_THEME",
    ()=>LIGHT_THEME
]);
const LIGHT_THEME = {
    mode: 'light',
    bg: '#FFFFFF',
    surface: '#F4F5F8',
    surfaceCard: '#FFFFFF',
    surfaceRaised: '#EEF0F8',
    surfaceGlass: 'rgba(255, 255, 255, 0.78)',
    dockBg: 'rgba(255, 255, 255, 0.88)',
    border: 'rgba(15, 23, 42, 0.08)',
    borderActive: 'rgba(59, 66, 159, 0.35)',
    accent: '#3B429F',
    accentSoft: '#C7C9F2',
    eyebrow: '#3B4275',
    badgeGreen: '#22C55E',
    badgeIndigo: '#4A50B5',
    badgePink: '#EC4899',
    text: '#0F172A',
    textMuted: '#64748B',
    textOnAccent: '#FFFFFF',
    textOnMedia: '#FFFFFF',
    danger: '#EF4444',
    success: '#22C55E',
    boxColors: [
        '#3B429F',
        '#22C55E',
        '#8B5CF6',
        '#F59E0B',
        '#EC4899',
        '#0EA5E9'
    ]
};
const DARK_THEME = {
    mode: 'dark',
    bg: '#0B0B12',
    surface: '#141418',
    surfaceCard: '#1A1A22',
    surfaceRaised: '#22222E',
    surfaceGlass: 'rgba(20, 20, 24, 0.78)',
    dockBg: 'rgba(20, 20, 24, 0.88)',
    border: 'rgba(255, 255, 255, 0.09)',
    borderActive: 'rgba(199, 201, 242, 0.45)',
    accent: '#3B429F',
    accentSoft: '#C7C9F2',
    eyebrow: '#A5B4FC',
    badgeGreen: '#22C55E',
    badgeIndigo: '#6366F1',
    badgePink: '#EC4899',
    text: '#F8FAFC',
    textMuted: '#94A3B8',
    textOnAccent: '#FFFFFF',
    textOnMedia: '#FFFFFF',
    danger: '#EF4444',
    success: '#22C55E',
    boxColors: [
        '#3B429F',
        '#22C55E',
        '#8B5CF6',
        '#F59E0B',
        '#EC4899',
        '#0EA5E9'
    ]
};
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
})]);})()

//# sourceMappingURL=src_1hjr82enezofh._.js.map