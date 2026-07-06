//#region src/services/financeService.ts
var BASE_URL = "http://localhost:3001";
var financeService = {
	async getTransactions(filters) {
		let url = `${BASE_URL}/transactions?_sort=date&_order=desc`;
		if (filters?.type && filters.type !== "all") url += `&type=${filters.type}`;
		let data = await (await fetch(url)).json();
		if (filters?.startDate) data = data.filter((t) => new Date(t.date) >= new Date(filters.startDate));
		if (filters?.endDate) data = data.filter((t) => new Date(t.date) <= new Date(filters.endDate));
		return data;
	},
	async addTransaction(transaction) {
		const newTransaction = {
			...transaction,
			date: (/* @__PURE__ */ new Date()).toISOString()
		};
		return (await fetch(`${BASE_URL}/transactions`, {
			method: "POST",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify(newTransaction)
		})).json();
	},
	async getCategories() {
		return (await fetch(`${BASE_URL}/categories`)).json();
	},
	async getBalance() {
		const transactions = await this.getTransactions();
		const incomes = transactions.filter((t) => t.type === "income").reduce((acc, t) => acc + t.amount, 0);
		const expenses = transactions.filter((t) => t.type === "expense").reduce((acc, t) => acc + t.amount, 0);
		return {
			incomes,
			expenses,
			total: incomes - expenses
		};
	}
};
//#endregion
export { financeService as t };
