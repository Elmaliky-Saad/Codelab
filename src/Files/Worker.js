   self.onmessage = (e) => {
    const { code, tests,fnname } = e.data

    try {
        const fn = new Function(`${code}; return ${fnname}`)()
        const results = tests.map(test=>{
            const actual = fnname=="Reverse"?fn(test.arg):fn(...test.arg)
            return {
                expected: test.result,
                actual:actual,
                passed: actual == test.result
            }
        })
        self.postMessage({ results })
    } catch (error) {
        self.postMessage({
            error: error.message
        })
    }
}
