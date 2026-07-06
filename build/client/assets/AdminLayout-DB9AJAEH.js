import { NavLink, Outlet, UNSAFE_withComponentProps } from "react-router";
import { jsx, jsxs } from "react/jsx-runtime";
//#region src/components/AdminLayout.tsx
var AdminLayout_default = UNSAFE_withComponentProps(function AdminLayout() {
	return /* @__PURE__ */ jsxs("div", {
		className: "flex min-h-screen bg-slate-50 font-sans text-slate-900",
		children: [/* @__PURE__ */ jsxs("aside", {
			className: "fixed inset-y-0 left-0 w-64 bg-purple-900 text-purple-100 flex flex-col shadow-2xl z-50",
			children: [
				/* @__PURE__ */ jsxs("div", {
					className: "p-6 flex items-center gap-3",
					children: [/* @__PURE__ */ jsx("div", {
						className: "h-10 w-10 bg-white rounded-xl overflow-hidden flex items-center justify-center shadow-inner border border-purple-800/30",
						children: /* @__PURE__ */ jsx("img", {
							src: "https://repositorio.sbrauble.com/arquivos/up/ecom/logo/6977a2a398386-4dhz8-jldw4-2230066046977a2a39838e.jpg",
							alt: "Void Logo",
							className: "h-full w-full object-cover"
						})
					}), /* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("h1", {
						className: "font-black text-white leading-none tracking-tight",
						children: "QUASAR"
					}), /* @__PURE__ */ jsx("p", {
						className: "text-[10px] font-bold text-purple-400 uppercase tracking-widest mt-1",
						children: "By Void Store"
					})] })]
				}),
				/* @__PURE__ */ jsxs("nav", {
					className: "flex-1 px-4 py-6 space-y-2",
					children: [
						/* @__PURE__ */ jsx(MenuLink, {
							to: "/",
							end: true,
							icon: "🏠",
							children: "Dashboard"
						}),
						/* @__PURE__ */ jsx(MenuLink, {
							to: "/finance",
							icon: "💰",
							children: "Financeiro"
						}),
						/* @__PURE__ */ jsx("div", {
							className: "pt-4 pb-2 px-3",
							children: /* @__PURE__ */ jsx("p", {
								className: "text-[10px] font-black text-purple-400 uppercase tracking-widest",
								children: "Gestão"
							})
						}),
						/* @__PURE__ */ jsx(MenuLink, {
							to: "/estoque",
							icon: "📦",
							disabled: true,
							children: "Estoque"
						}),
						/* @__PURE__ */ jsx(MenuLink, {
							to: "/torneios",
							icon: "🏆",
							disabled: true,
							children: "Torneios"
						}),
						/* @__PURE__ */ jsx(MenuLink, {
							to: "/clientes",
							icon: "👥",
							disabled: true,
							children: "Clientes"
						})
					]
				}),
				/* @__PURE__ */ jsx("div", {
					className: "p-4 border-t border-purple-800/50 bg-purple-950/30",
					children: /* @__PURE__ */ jsxs("div", {
						className: "flex items-center gap-3 p-2",
						children: [/* @__PURE__ */ jsx("div", {
							className: "h-8 w-8 rounded-full bg-purple-500/20 border border-purple-400/30 flex items-center justify-center text-xs font-bold",
							children: "LA"
						}), /* @__PURE__ */ jsxs("div", {
							className: "overflow-hidden",
							children: [/* @__PURE__ */ jsx("p", {
								className: "text-xs font-bold text-white truncate",
								children: "Leandro Andreaci"
							}), /* @__PURE__ */ jsx("p", {
								className: "text-[10px] text-purple-400 truncate",
								children: "Store Manager"
							})]
						})]
					})
				})
			]
		}), /* @__PURE__ */ jsxs("main", {
			className: "flex-1 pl-64",
			children: [/* @__PURE__ */ jsxs("header", {
				className: "sticky top-0 h-16 bg-white/80 backdrop-blur-md border-b border-slate-200 px-8 flex items-center justify-between z-40",
				children: [/* @__PURE__ */ jsxs("div", {
					className: "flex items-center gap-2 text-sm font-medium text-slate-500",
					children: [
						/* @__PURE__ */ jsx("span", { children: "Quasar" }),
						/* @__PURE__ */ jsx("span", {
							className: "text-slate-300",
							children: "/"
						}),
						/* @__PURE__ */ jsx("span", {
							className: "text-purple-900 font-bold capitalize",
							children: "Dashboard"
						})
					]
				}), /* @__PURE__ */ jsx("div", {
					className: "flex items-center gap-4",
					children: /* @__PURE__ */ jsx("button", {
						className: "h-9 w-9 flex items-center justify-center rounded-lg hover:bg-slate-100 transition-colors text-slate-500",
						children: "🔔"
					})
				})]
			}), /* @__PURE__ */ jsx("div", {
				className: "p-8",
				children: /* @__PURE__ */ jsx(Outlet, {})
			})]
		})]
	});
});
function MenuLink({ to, children, icon, end, disabled }) {
	if (disabled) return /* @__PURE__ */ jsxs("div", {
		className: "flex items-center gap-3 px-4 py-3 rounded-xl text-purple-300/40 text-sm font-bold cursor-not-allowed grayscale",
		children: [
			/* @__PURE__ */ jsx("span", {
				className: "text-lg opacity-50",
				children: icon
			}),
			children,
			/* @__PURE__ */ jsx("span", {
				className: "ml-auto text-[8px] bg-purple-800/50 px-1.5 py-0.5 rounded-full text-purple-400",
				children: "EM BREVE"
			})
		]
	});
	return /* @__PURE__ */ jsxs(NavLink, {
		to,
		end,
		className: ({ isActive }) => `
        flex items-center gap-3 px-4 py-3 rounded-xl transition-all text-sm font-bold
        ${isActive ? "bg-white text-purple-900 shadow-xl shadow-purple-950/20" : "text-purple-300 hover:bg-purple-800/50 hover:text-white"}
      `,
		children: [/* @__PURE__ */ jsx("span", {
			className: "text-lg",
			children: icon
		}), children]
	});
}
//#endregion
export { AdminLayout_default as default };
