import { NumericFormat } from 'react-number-format'

function Valor({ numero }) {
  return (
    <NumericFormat
      value={numero}
      displayType="text"
      thousandSeparator="."
      decimalSeparator=","
      decimalScale={2}
      fixedDecimalScale
      prefix="R$ "
    />
  )
}

export default Valor