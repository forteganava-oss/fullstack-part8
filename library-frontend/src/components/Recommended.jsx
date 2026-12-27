
import { useQuery } from "@apollo/client/react";
import { ALL_BOOKS, me} from "../queries";


const Recommended = (props) => {
   const resultUser = useQuery(me)
   const favoriteGenre = resultUser.data?.me?.favoriteGenre
   const resultBooks = useQuery(ALL_BOOKS,{
    variables: {genre: favoriteGenre},
    skip: !favoriteGenre,
   })
   if (!props.show) {
    return null
  }
   if (resultUser.loading || resultBooks.loading) {
    return (<div>loading...</div>)
   }
   const recommendedBooks = resultBooks.data?.allBooks || []
   return (
    <div>
      <h2>recommended books</h2>

      <table>
        <tbody>
          <tr>
            <th></th>
            <th>author</th>
            <th>published</th>
          </tr>
          {recommendedBooks.map((a) => (
            <tr key={a.id}>
              <td>{a.title}</td>
              <td>{a.author.name}</td>
              <td>{a.published}</td>
            </tr>
          ))}
        </tbody>
      </table>
      
    </div>
  )
}


export default Recommended