import { t as financeService } from "./financeService-CnzKSg0O.js";
import { UNSAFE_withComponentProps, useNavigate } from "react-router";
import { jsx, jsxs } from "react/jsx-runtime";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
//#region src/pages/Finance/NewTransactionPage.tsx
var schema = yup.object({
	description: yup.string().required("Descrição é obrigatória"),
	amount: yup.number().transform((value) => isNaN(value) ? void 0 : value).required("Valor é obrigatório").positive("O valor deve ser maior que zero"),
	type: yup.string().oneOf(["income", "expense"]).required(),
	categoryId: yup.string().required("Selecione uma categoria")
}).required();
var NewTransactionPage_default = UNSAFE_withComponentProps(function NewTransactionPage() {
	const navigate = useNavigate();
	const [categories, setCategories] = useState([]);
	const [loading, setLoading] = useState(false);
	const { register, handleSubmit, setValue, watch, formState: { errors } } = useForm({
		resolver: yupResolver(schema),
		defaultValues: {
			description: "",
			type: "income",
			categoryId: ""
		}
	});
	const selectedType = watch("type");
	const selectedCategoryId = watch("categoryId");
	useEffect(() => {
		financeService.getCategories().then(setCategories);
	}, []);
	const onSubmit = async (data) => {
		setLoading(true);
		try {
			await financeService.addTransaction({
				...data,
				amount: Number(data.amount)
			});
			navigate("/finance");
		} catch (error) {
			console.error("Error saving transaction:", error);
		} finally {
			setLoading(false);
		}
	};
	return /* @__PURE__ */ jsxs("div", {
		className: "max-w-2xl mx-auto animate-in fade-in slide-in-from-bottom-4 duration-500",
		children: [
			/* @__PURE__ */ jsxs("div", {
				className: "flex items-center gap-4 mb-8",
				children: [/* @__PURE__ */ jsx("button", {
					onClick: () => navigate(-1),
					className: "h-10 w-10 flex items-center justify-center rounded-xl bg-white border border-slate-200 text-slate-400 hover:text-purple-600 hover:border-purple-200 transition-all shadow-sm",
					children: "←"
				}), /* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("h1", {
					className: "text-2xl font-black text-purple-950 tracking-tight",
					children: "Novo Lançamento"
				}), /* @__PURE__ */ jsx("p", {
					className: "text-slate-500 text-sm font-medium",
					children: "Registre uma nova movimentação no Quasar."
				})] })]
			}),
			/* @__PURE__ */ jsx("div", {
				className: "bg-white rounded-3xl border border-slate-200 shadow-xl shadow-purple-900/5 overflow-hidden",
				children: /* @__PURE__ */ jsxs("form", {
					onSubmit: handleSubmit(onSubmit),
					className: "p-8 space-y-6",
					children: [
						/* @__PURE__ */ jsxs("div", {
							className: "grid grid-cols-1 md:grid-cols-2 gap-6",
							children: [/* @__PURE__ */ jsxs("div", {
								className: "space-y-2",
								children: [/* @__PURE__ */ jsx("label", {
									className: "text-xs font-black text-purple-900 uppercase tracking-widest",
									children: "Tipo de Fluxo"
								}), /* @__PURE__ */ jsxs("div", {
									className: "grid grid-cols-2 gap-2 p-1 bg-slate-50 rounded-2xl border border-slate-100",
									children: [/* @__PURE__ */ jsx("button", {
										type: "button",
										onClick: () => setValue("type", "income"),
										className: `py-3 rounded-xl text-xs font-black transition-all ${selectedType === "income" ? "bg-white text-emerald-600 shadow-sm" : "text-slate-400 hover:text-slate-600"}`,
										children: "ENTRADA"
									}), /* @__PURE__ */ jsx("button", {
										type: "button",
										onClick: () => setValue("type", "expense"),
										className: `py-3 rounded-xl text-xs font-black transition-all ${selectedType === "expense" ? "bg-white text-rose-600 shadow-sm" : "text-slate-400 hover:text-slate-600"}`,
										children: "SAÍDA"
									})]
								})]
							}), /* @__PURE__ */ jsxs("div", {
								className: "space-y-2",
								children: [
									/* @__PURE__ */ jsx("label", {
										className: "text-xs font-black text-purple-900 uppercase tracking-widest",
										children: "Valor Bruto (R$)"
									}),
									/* @__PURE__ */ jsx("input", {
										type: "number",
										step: "0.01",
										...register("amount"),
										className: `w-full px-4 py-4 bg-slate-50 border rounded-2xl focus:outline-none focus:ring-4 focus:ring-purple-500/10 focus:border-purple-500 transition-all text-lg font-black tabular-nums ${errors.amount ? "border-rose-500" : "border-slate-200"}`,
										placeholder: "0,00"
									}),
									errors.amount && /* @__PURE__ */ jsx("p", {
										className: "text-[10px] text-rose-500 font-bold uppercase",
										children: errors.amount.message
									})
								]
							})]
						}),
						/* @__PURE__ */ jsxs("div", {
							className: "space-y-2",
							children: [
								/* @__PURE__ */ jsx("label", {
									className: "text-xs font-black text-purple-900 uppercase tracking-widest",
									children: "Descrição do Lançamento"
								}),
								/* @__PURE__ */ jsx("input", {
									type: "text",
									...register("description"),
									className: `w-full px-4 py-4 bg-slate-50 border rounded-2xl focus:outline-none focus:ring-4 focus:ring-purple-500/10 focus:border-purple-500 transition-all text-sm font-bold ${errors.description ? "border-rose-500" : "border-slate-200"}`,
									placeholder: "Ex: Venda de 4x Sheoldred, the Apocalypse"
								}),
								errors.description && /* @__PURE__ */ jsx("p", {
									className: "text-[10px] text-rose-500 font-bold uppercase",
									children: errors.description.message
								})
							]
						}),
						/* @__PURE__ */ jsxs("div", {
							className: "space-y-2",
							children: [
								/* @__PURE__ */ jsx("label", {
									className: "text-xs font-black text-purple-900 uppercase tracking-widest",
									children: "Categoria"
								}),
								/* @__PURE__ */ jsx("div", {
									className: "grid grid-cols-2 sm:grid-cols-3 gap-3",
									children: categories.map((c) => /* @__PURE__ */ jsxs("button", {
										type: "button",
										onClick: () => setValue("categoryId", c.id, { shouldValidate: true }),
										className: `p-4 rounded-2xl border-2 transition-all text-left flex flex-col gap-2 ${selectedCategoryId === c.id ? "border-purple-600 bg-purple-50/50" : "border-slate-100 bg-white hover:border-purple-200"} ${errors.categoryId ? "border-rose-200 bg-rose-50/20" : ""}`,
										children: [/* @__PURE__ */ jsx("div", {
											className: "h-3 w-3 rounded-full",
											style: { backgroundColor: c.color }
										}), /* @__PURE__ */ jsx("span", {
											className: `text-[10px] font-black uppercase tracking-tight ${selectedCategoryId === c.id ? "text-purple-900" : "text-slate-500"}`,
											children: c.name
										})]
									}, c.id))
								}),
								errors.categoryId && /* @__PURE__ */ jsx("p", {
									className: "text-[10px] text-rose-500 font-bold uppercase",
									children: errors.categoryId.message
								}),
								/* @__PURE__ */ jsx("input", {
									type: "hidden",
									...register("categoryId")
								})
							]
						}),
						/* @__PURE__ */ jsxs("div", {
							className: "pt-6 border-t border-slate-100 flex gap-4",
							children: [/* @__PURE__ */ jsx("button", {
								type: "button",
								onClick: () => navigate(-1),
								className: "flex-1 py-4 px-6 rounded-2xl text-xs font-black text-slate-500 hover:bg-slate-50 transition-all uppercase tracking-widest",
								children: "Cancelar"
							}), /* @__PURE__ */ jsx("button", {
								type: "submit",
								disabled: loading,
								className: "flex-[2] bg-purple-600 hover:bg-purple-700 disabled:opacity-50 text-white font-black py-4 px-6 rounded-2xl transition-all shadow-xl shadow-purple-200 active:scale-[0.98] text-xs uppercase tracking-widest",
								children: loading ? "Processando..." : "Confirmar Lançamento"
							})]
						})
					]
				})
			}),
			/* @__PURE__ */ jsxs("div", {
				className: "mt-8 bg-amber-50 border border-amber-100 p-6 rounded-3xl flex gap-4 items-start",
				children: [/* @__PURE__ */ jsx("span", {
					className: "text-xl",
					children: "💡"
				}), /* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("h4", {
					className: "text-amber-900 font-bold text-sm mb-1",
					children: "Dica Quasar"
				}), /* @__PURE__ */ jsx("p", {
					className: "text-amber-800/80 text-xs font-medium leading-relaxed",
					children: "Mantenha as descrições claras para facilitar a conciliação bancária no final do dia. Para vendas da Liga Magic, inclua o número do pedido."
				})] })]
			})
		]
	});
});
//#endregion
export { NewTransactionPage_default as default };
