import { t as financeService } from "./financeService-CnzKSg0O.js";
import { NavLink, UNSAFE_withComponentProps } from "react-router";
import { jsx, jsxs } from "react/jsx-runtime";
import { useEffect, useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import { Tabs } from "@base-ui/react";
import { Cell, Legend, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
//#region src/pages/Finance/FinancePage.tsx
var FinancePage_default = UNSAFE_withComponentProps(function FinancePage() {
	const [transactions, setTransactions] = useState([]);
	const [categories, setCategories] = useState([]);
	const [balance, setBalance] = useState({
		incomes: 0,
		expenses: 0,
		total: 0
	});
	const { register, watch, reset: resetFilters } = useForm({ defaultValues: {
		type: "all",
		startDate: "",
		endDate: ""
	} });
	const filters = watch();
	const fetchData = async () => {
		const [t, b, c] = await Promise.all([
			financeService.getTransactions(filters),
			financeService.getBalance(),
			financeService.getCategories()
		]);
		setTransactions(t);
		setBalance(b);
		setCategories(c);
	};
	useEffect(() => {
		fetchData();
	}, [filters]);
	const chartData = useMemo(() => {
		const data = {};
		transactions.forEach((t) => {
			const category = categories.find((c) => c.id === t.categoryId);
			if (!category) return;
			if (!data[t.categoryId]) data[t.categoryId] = {
				name: category.name,
				value: 0,
				color: category.color
			};
			data[t.categoryId].value += t.amount;
		});
		return Object.values(data);
	}, [transactions, categories]);
	const formatCurrency = (value) => {
		return new Intl.NumberFormat("pt-BR", {
			style: "currency",
			currency: "BRL"
		}).format(value);
	};
	return /* @__PURE__ */ jsxs("div", {
		className: "p-6 max-w-6xl mx-auto space-y-8 bg-slate-50 min-h-screen font-sans",
		children: [
			/* @__PURE__ */ jsxs("header", {
				className: "flex justify-between items-center border-b border-purple-100 pb-6",
				children: [/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("h1", {
					className: "text-3xl font-extrabold text-purple-900 tracking-tight",
					children: "Quasar - Financeiro"
				}), /* @__PURE__ */ jsx("p", {
					className: "text-slate-500 text-sm",
					children: "Gestão financeira da Void Store"
				})] }), /* @__PURE__ */ jsxs("div", {
					className: "flex items-center gap-4",
					children: [/* @__PURE__ */ jsx(NavLink, {
						to: "/finance/new",
						className: "bg-purple-600 hover:bg-purple-700 text-white text-xs font-black px-4 py-2 rounded-lg transition-all shadow-lg shadow-purple-100 uppercase tracking-wider flex items-center justify-center h-10",
						children: "Novo Lançamento"
					}), /* @__PURE__ */ jsx("div", {
						className: "h-12 w-12 bg-white rounded-xl overflow-hidden flex items-center justify-center shadow-lg shadow-purple-200 border border-purple-100",
						children: /* @__PURE__ */ jsx("img", {
							src: "https://repositorio.sbrauble.com/arquivos/up/ecom/logo/6977a2a398386-4dhz8-jldw4-2230066046977a2a39838e.jpg",
							alt: "Void Logo",
							className: "h-full w-full object-cover"
						})
					})]
				})]
			}),
			/* @__PURE__ */ jsxs("div", {
				className: "grid grid-cols-1 md:grid-cols-3 gap-6",
				children: [
					/* @__PURE__ */ jsx(Card, {
						title: "Saldo Total",
						value: formatCurrency(balance.total),
						color: "text-purple-900",
						bgColor: "bg-purple-50",
						borderColor: "border-purple-200"
					}),
					/* @__PURE__ */ jsx(Card, {
						title: "Entradas",
						value: formatCurrency(balance.incomes),
						color: "text-emerald-600",
						bgColor: "bg-white",
						borderColor: "border-slate-200"
					}),
					/* @__PURE__ */ jsx(Card, {
						title: "Saídas",
						value: formatCurrency(balance.expenses),
						color: "text-rose-600",
						bgColor: "bg-white",
						borderColor: "border-slate-200"
					})
				]
			}),
			/* @__PURE__ */ jsxs("div", {
				className: "grid grid-cols-1 lg:grid-cols-3 gap-8",
				children: [/* @__PURE__ */ jsx("div", {
					className: "lg:col-span-2 space-y-6",
					children: /* @__PURE__ */ jsx("div", {
						className: "bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden",
						children: /* @__PURE__ */ jsxs(Tabs.Root, {
							defaultValue: "history",
							className: "flex flex-col",
							children: [
								/* @__PURE__ */ jsxs(Tabs.List, {
									className: "flex border-b border-slate-200 bg-purple-50/30 p-1.5",
									children: [/* @__PURE__ */ jsx(Tabs.Tab, {
										value: "history",
										className: "flex-1 px-4 py-2.5 text-sm font-bold text-slate-500 data-[selected]:text-purple-700 data-[selected]:bg-white data-[selected]:shadow-sm rounded-xl transition-all cursor-pointer text-center",
										children: "Histórico"
									}), /* @__PURE__ */ jsx(Tabs.Tab, {
										value: "new",
										className: "flex-1 px-4 py-2.5 text-sm font-bold text-slate-500 data-[selected]:text-purple-700 data-[selected]:bg-white data-[selected]:shadow-sm rounded-xl transition-all cursor-pointer text-center",
										children: "Nova Transação"
									})]
								}),
								/* @__PURE__ */ jsxs(Tabs.Panel, {
									value: "history",
									className: "p-0",
									children: [/* @__PURE__ */ jsxs("div", {
										className: "p-4 bg-purple-50/10 border-b border-slate-100 grid grid-cols-1 sm:grid-cols-3 gap-4",
										children: [
											/* @__PURE__ */ jsxs("div", {
												className: "space-y-1.5",
												children: [/* @__PURE__ */ jsx("label", {
													className: "text-[10px] font-black text-purple-400 uppercase tracking-widest",
													children: "Tipo"
												}), /* @__PURE__ */ jsxs("select", {
													...register("type"),
													className: "w-full text-sm px-3 py-2 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-300 transition-all",
													children: [
														/* @__PURE__ */ jsx("option", {
															value: "all",
															children: "Todos os Lançamentos"
														}),
														/* @__PURE__ */ jsx("option", {
															value: "income",
															children: "Entradas"
														}),
														/* @__PURE__ */ jsx("option", {
															value: "expense",
															children: "Saídas"
														})
													]
												})]
											}),
											/* @__PURE__ */ jsxs("div", {
												className: "space-y-1.5",
												children: [/* @__PURE__ */ jsx("label", {
													className: "text-[10px] font-black text-purple-400 uppercase tracking-widest",
													children: "Início"
												}), /* @__PURE__ */ jsx("input", {
													type: "date",
													...register("startDate"),
													className: "w-full text-sm px-3 py-2 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-300 transition-all"
												})]
											}),
											/* @__PURE__ */ jsxs("div", {
												className: "space-y-1.5",
												children: [/* @__PURE__ */ jsx("label", {
													className: "text-[10px] font-black text-purple-400 uppercase tracking-widest",
													children: "Fim"
												}), /* @__PURE__ */ jsx("input", {
													type: "date",
													...register("endDate"),
													className: "w-full text-sm px-3 py-2 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-300 transition-all"
												})]
											})
										]
									}), /* @__PURE__ */ jsx("div", {
										className: "divide-y divide-slate-100 max-h-[500px] overflow-y-auto",
										children: transactions.length === 0 ? /* @__PURE__ */ jsxs("div", {
											className: "p-16 text-center",
											children: [
												/* @__PURE__ */ jsx("div", {
													className: "w-16 h-16 bg-purple-50 rounded-full flex items-center justify-center mx-auto mb-4",
													children: /* @__PURE__ */ jsx("span", {
														className: "text-2xl text-purple-200",
														children: "∅"
													})
												}),
												/* @__PURE__ */ jsx("p", {
													className: "text-slate-400 text-sm font-medium",
													children: "Nenhuma transação encontrada."
												}),
												/* @__PURE__ */ jsx("button", {
													onClick: () => resetFilters(),
													className: "mt-3 text-purple-600 text-xs font-bold hover:text-purple-700 transition-colors",
													children: "Limpar todos os filtros"
												})
											]
										}) : transactions.map((t) => /* @__PURE__ */ jsxs("div", {
											className: "p-5 flex justify-between items-center hover:bg-purple-50/30 transition-colors group",
											children: [/* @__PURE__ */ jsxs("div", {
												className: "flex gap-4 items-center",
												children: [/* @__PURE__ */ jsx("div", {
													className: `w-12 h-12 rounded-2xl flex items-center justify-center text-lg shadow-sm ${t.type === "income" ? "bg-emerald-50 text-emerald-600" : "bg-rose-50 text-rose-600"}`,
													children: t.type === "income" ? "↓" : "↑"
												}), /* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("p", {
													className: "font-bold text-slate-800 text-sm group-hover:text-purple-900 transition-colors",
													children: t.description
												}), /* @__PURE__ */ jsxs("p", {
													className: "text-[11px] text-slate-400 font-medium",
													children: [
														categories.find((c) => c.id === t.categoryId)?.name,
														" • ",
														new Date(t.date).toLocaleDateString("pt-BR")
													]
												})] })]
											}), /* @__PURE__ */ jsxs("p", {
												className: `font-black text-sm tabular-nums ${t.type === "income" ? "text-emerald-600" : "text-rose-600"}`,
												children: [
													t.type === "income" ? "+" : "-",
													" ",
													formatCurrency(t.amount)
												]
											})]
										}, t.id))
									})]
								}),
								/* @__PURE__ */ jsx(Tabs.Panel, {
									value: "new",
									className: "p-8",
									children: /* @__PURE__ */ jsx(TransactionForm, {
										categories,
										onSave: async (data) => {
											await financeService.addTransaction(data);
											await fetchData();
										}
									})
								})
							]
						})
					})
				}), /* @__PURE__ */ jsxs("div", {
					className: "space-y-6",
					children: [/* @__PURE__ */ jsxs("div", {
						className: "bg-white p-6 rounded-2xl border border-slate-200 shadow-sm h-fit",
						children: [/* @__PURE__ */ jsx("h3", {
							className: "text-[11px] font-black text-purple-900 mb-6 uppercase tracking-widest",
							children: "Category Analysis"
						}), /* @__PURE__ */ jsx("div", {
							className: "h-64 w-full",
							children: chartData.length > 0 ? /* @__PURE__ */ jsx(ResponsiveContainer, {
								width: "100%",
								height: "100%",
								children: /* @__PURE__ */ jsxs(PieChart, { children: [
									/* @__PURE__ */ jsx(Pie, {
										data: chartData,
										cx: "50%",
										cy: "50%",
										innerRadius: 70,
										outerRadius: 90,
										paddingAngle: 8,
										dataKey: "value",
										stroke: "none",
										children: chartData.map((entry, index) => /* @__PURE__ */ jsx(Cell, { fill: entry.color }, `cell-${index}`))
									}),
									/* @__PURE__ */ jsx(Tooltip, {
										formatter: (value) => formatCurrency(Number(value)),
										contentStyle: {
											borderRadius: "12px",
											border: "none",
											boxShadow: "0 10px 15px -3px rgb(0 0 0 / 0.1)",
											fontSize: "12px",
											fontWeight: "bold"
										}
									}),
									/* @__PURE__ */ jsx(Legend, {
										iconType: "circle",
										wrapperStyle: {
											paddingTop: "20px",
											fontSize: "11px",
											fontWeight: "bold"
										}
									})
								] })
							}) : /* @__PURE__ */ jsx("div", {
								className: "h-full flex items-center justify-center text-slate-400 text-xs text-center italic",
								children: "Not enough data for analysis."
							})
						})]
					}), /* @__PURE__ */ jsxs("div", {
						className: "bg-purple-600 p-8 rounded-2xl text-white shadow-xl shadow-purple-200 relative overflow-hidden group",
						children: [
							/* @__PURE__ */ jsx("div", { className: "absolute -right-4 -top-4 w-24 h-24 bg-purple-500 rounded-full opacity-50 transition-transform group-hover:scale-125" }),
							/* @__PURE__ */ jsx("h4", {
								className: "font-black text-lg mb-2 relative z-10",
								children: "Quasar Insights"
							}),
							/* @__PURE__ */ jsx("p", {
								className: "text-purple-100 text-xs leading-relaxed relative z-10 font-medium",
								children: "Use the category chart to identify which Magic products have the highest profit margins this month."
							})
						]
					})]
				})]
			})
		]
	});
});
function Card({ title, value, color, bgColor, borderColor }) {
	return /* @__PURE__ */ jsxs("div", {
		className: `${bgColor} p-6 rounded-2xl border ${borderColor} shadow-sm space-y-2 transition-all hover:shadow-md`,
		children: [/* @__PURE__ */ jsx("p", {
			className: "text-[10px] font-black text-slate-400 uppercase tracking-widest",
			children: title
		}), /* @__PURE__ */ jsx("p", {
			className: `text-2xl font-black ${color} tracking-tight`,
			children: value
		})]
	});
}
var transactionSchema = yup.object({
	description: yup.string().required("Descrição é obrigatória"),
	amount: yup.number().transform((value) => isNaN(value) ? void 0 : value).required("Valor é obrigatório").positive("O valor deve ser maior que zero"),
	type: yup.string().oneOf(["income", "expense"]).required(),
	categoryId: yup.string().required("Selecione uma categoria")
}).required();
function TransactionForm({ categories, onSave }) {
	const { register, handleSubmit, reset, formState: { errors } } = useForm({
		resolver: yupResolver(transactionSchema),
		defaultValues: {
			description: "",
			type: "income",
			categoryId: ""
		}
	});
	const onSubmit = async (data) => {
		await onSave(data);
		reset();
	};
	return /* @__PURE__ */ jsxs("form", {
		onSubmit: handleSubmit(onSubmit),
		className: "space-y-5 max-w-md",
		children: [
			/* @__PURE__ */ jsxs("div", {
				className: "space-y-1.5",
				children: [
					/* @__PURE__ */ jsx("label", {
						className: "text-xs font-black text-purple-900 uppercase tracking-wider",
						children: "Transaction Description"
					}),
					/* @__PURE__ */ jsx("input", {
						type: "text",
						...register("description"),
						className: `w-full px-4 py-3 bg-slate-50 border rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 transition-all text-sm font-medium ${errors.description ? "border-rose-500" : "border-slate-200"}`,
						placeholder: "Ex: Booster Box Murders at Karlov Manor"
					}),
					errors.description && /* @__PURE__ */ jsx("p", {
						className: "text-[10px] text-rose-500 font-bold uppercase",
						children: errors.description.message
					})
				]
			}),
			/* @__PURE__ */ jsxs("div", {
				className: "grid grid-cols-2 gap-4",
				children: [/* @__PURE__ */ jsxs("div", {
					className: "space-y-1.5",
					children: [
						/* @__PURE__ */ jsx("label", {
							className: "text-xs font-black text-purple-900 uppercase tracking-wider",
							children: "Gross Amount"
						}),
						/* @__PURE__ */ jsx("input", {
							type: "number",
							step: "0.01",
							...register("amount"),
							className: `w-full px-4 py-3 bg-slate-50 border rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 transition-all text-sm font-bold tabular-nums ${errors.amount ? "border-rose-500" : "border-slate-200"}`,
							placeholder: "0,00"
						}),
						errors.amount && /* @__PURE__ */ jsx("p", {
							className: "text-[10px] text-rose-500 font-bold uppercase",
							children: errors.amount.message
						})
					]
				}), /* @__PURE__ */ jsxs("div", {
					className: "space-y-1.5",
					children: [/* @__PURE__ */ jsx("label", {
						className: "text-xs font-black text-purple-900 uppercase tracking-wider",
						children: "Direction"
					}), /* @__PURE__ */ jsxs("select", {
						...register("type"),
						className: "w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 transition-all text-sm font-bold",
						children: [/* @__PURE__ */ jsx("option", {
							value: "income",
							children: "Income (+)"
						}), /* @__PURE__ */ jsx("option", {
							value: "expense",
							children: "Expense (-)"
						})]
					})]
				})]
			}),
			/* @__PURE__ */ jsxs("div", {
				className: "space-y-1.5",
				children: [
					/* @__PURE__ */ jsx("label", {
						className: "text-xs font-black text-purple-900 uppercase tracking-wider",
						children: "Category"
					}),
					/* @__PURE__ */ jsxs("select", {
						...register("categoryId"),
						className: `w-full px-4 py-3 bg-slate-50 border rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 transition-all text-sm font-bold ${errors.categoryId ? "border-rose-500" : "border-slate-200"}`,
						children: [/* @__PURE__ */ jsx("option", {
							value: "",
							children: "Select a category..."
						}), categories.map((c) => /* @__PURE__ */ jsx("option", {
							value: c.id,
							children: c.name
						}, c.id))]
					}),
					errors.categoryId && /* @__PURE__ */ jsx("p", {
						className: "text-[10px] text-rose-500 font-bold uppercase",
						children: errors.categoryId.message
					})
				]
			}),
			/* @__PURE__ */ jsx("button", {
				type: "submit",
				className: "w-full bg-purple-600 hover:bg-purple-700 text-white font-black py-4 rounded-xl transition-all shadow-xl shadow-purple-100 active:scale-[0.97] text-sm uppercase tracking-widest mt-4",
				children: "Confirm Transaction"
			})
		]
	});
}
//#endregion
export { FinancePage_default as default };
