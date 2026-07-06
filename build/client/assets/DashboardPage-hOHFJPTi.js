import { t as financeService } from "./financeService-CnzKSg0O.js";
import { UNSAFE_withComponentProps } from "react-router";
import { jsx, jsxs } from "react/jsx-runtime";
import { useEffect, useState } from "react";
//#region src/pages/Dashboard/DashboardPage.tsx
var DashboardPage_default = UNSAFE_withComponentProps(function DashboardPage() {
	const [balance, setBalance] = useState({
		incomes: 0,
		expenses: 0,
		total: 0
	});
	const [recent, setRecent] = useState([]);
	useEffect(() => {
		const fetchData = async () => {
			const [b, trans] = await Promise.all([financeService.getBalance(), financeService.getTransactions()]);
			setBalance(b);
			setRecent(trans.slice(0, 5));
		};
		fetchData();
	}, []);
	const formatCurrency = (value) => {
		return new Intl.NumberFormat("pt-BR", {
			style: "currency",
			currency: "BRL"
		}).format(value);
	};
	return /* @__PURE__ */ jsxs("div", {
		className: "space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700",
		children: [
			/* @__PURE__ */ jsxs("div", {
				className: "flex flex-col gap-1",
				children: [/* @__PURE__ */ jsx("h2", {
					className: "text-3xl font-black text-purple-950 tracking-tight",
					children: "Bem-vindo ao Quasar"
				}), /* @__PURE__ */ jsx("p", {
					className: "text-slate-500 font-medium",
					children: "Gestão inteligente para a Void Store."
				})]
			}),
			/* @__PURE__ */ jsxs("div", {
				className: "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6",
				children: [
					/* @__PURE__ */ jsx(StatCard, {
						title: "Saldo em Caixa",
						value: formatCurrency(balance.total),
						icon: "💰",
						color: "text-purple-600"
					}),
					/* @__PURE__ */ jsx(StatCard, {
						title: "Vendas do Mês",
						value: formatCurrency(balance.incomes),
						icon: "📈",
						color: "text-emerald-600"
					}),
					/* @__PURE__ */ jsx(StatCard, {
						title: "Novos Pedidos",
						value: "24",
						icon: "📦",
						color: "text-blue-600"
					}),
					/* @__PURE__ */ jsx(StatCard, {
						title: "Jogadores Ativos",
						value: "156",
						icon: "🎮",
						color: "text-orange-600"
					})
				]
			}),
			/* @__PURE__ */ jsxs("div", {
				className: "grid grid-cols-1 lg:grid-cols-2 gap-8",
				children: [/* @__PURE__ */ jsxs("div", {
					className: "bg-white p-6 rounded-2xl border border-slate-200 shadow-sm",
					children: [/* @__PURE__ */ jsxs("div", {
						className: "flex justify-between items-center mb-6",
						children: [/* @__PURE__ */ jsx("h3", {
							className: "font-black text-purple-900 uppercase tracking-widest text-xs",
							children: "Atividade Recente"
						}), /* @__PURE__ */ jsx("button", {
							className: "text-purple-600 font-bold text-xs hover:underline",
							children: "Ver Tudo"
						})]
					}), /* @__PURE__ */ jsx("div", {
						className: "space-y-4",
						children: recent.map((t) => /* @__PURE__ */ jsxs("div", {
							className: "flex items-center gap-4 p-3 hover:bg-slate-50 rounded-xl transition-colors",
							children: [
								/* @__PURE__ */ jsx("div", {
									className: `h-10 w-10 rounded-lg flex items-center justify-center text-lg ${t.type === "income" ? "bg-emerald-50 text-emerald-600" : "bg-rose-50 text-rose-600"}`,
									children: t.type === "income" ? "↓" : "↑"
								}),
								/* @__PURE__ */ jsxs("div", {
									className: "flex-1",
									children: [/* @__PURE__ */ jsx("p", {
										className: "text-sm font-bold text-slate-800",
										children: t.description
									}), /* @__PURE__ */ jsx("p", {
										className: "text-[10px] text-slate-400 font-bold uppercase",
										children: new Date(t.date).toLocaleDateString("pt-BR")
									})]
								}),
								/* @__PURE__ */ jsxs("p", {
									className: `text-sm font-black ${t.type === "income" ? "text-emerald-600" : "text-rose-600"}`,
									children: [
										t.type === "income" ? "+" : "-",
										" ",
										formatCurrency(t.amount)
									]
								})
							]
						}, t.id))
					})]
				}), /* @__PURE__ */ jsx("div", {
					className: "bg-purple-900 p-8 rounded-3xl text-white relative overflow-hidden shadow-2xl",
					children: /* @__PURE__ */ jsxs("div", {
						className: "relative z-10 h-full flex flex-col justify-between",
						children: [/* @__PURE__ */ jsxs("div", { children: [
							/* @__PURE__ */ jsx("h3", {
								className: "text-xl font-black mb-2 uppercase tracking-widest text-purple-300",
								children: "Quasar Insights"
							}),
							/* @__PURE__ */ jsx("h3", {
								className: "text-2xl font-black mb-4 leading-tight",
								children: "Pronto para o próximo torneio?"
							}),
							/* @__PURE__ */ jsx("p", {
								className: "text-purple-200 text-sm font-medium mb-6",
								children: "Faltam apenas 3 dias para o FNM. Certifique-se de que o estoque de boosters está em dia."
							})
						] }), /* @__PURE__ */ jsxs("div", {
							className: "flex gap-3",
							children: [/* @__PURE__ */ jsx("button", {
								className: "bg-white text-purple-900 px-6 py-3 rounded-xl font-bold text-xs uppercase tracking-widest hover:bg-purple-50 transition-colors",
								children: "Ver Torneios"
							}), /* @__PURE__ */ jsx("button", {
								className: "bg-purple-800 text-white px-6 py-3 rounded-xl font-bold text-xs uppercase tracking-widest hover:bg-purple-700 transition-colors border border-purple-700",
								children: "Checar Estoque"
							})]
						})]
					})
				})]
			})
		]
	});
});
function StatCard({ title, value, icon, color }) {
	return /* @__PURE__ */ jsxs("div", {
		className: "bg-white p-6 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow",
		children: [
			/* @__PURE__ */ jsxs("div", {
				className: "flex justify-between items-start mb-4",
				children: [/* @__PURE__ */ jsx("span", {
					className: "text-2xl",
					children: icon
				}), /* @__PURE__ */ jsx("span", {
					className: "text-[10px] font-black text-emerald-500 bg-emerald-50 px-2 py-0.5 rounded-full",
					children: "+12%"
				})]
			}),
			/* @__PURE__ */ jsx("p", {
				className: "text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1",
				children: title
			}),
			/* @__PURE__ */ jsx("p", {
				className: `text-xl font-black ${color} tracking-tight`,
				children: value
			})
		]
	});
}
//#endregion
export { DashboardPage_default as default };
