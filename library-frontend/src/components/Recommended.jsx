
import { useQuery } from "@apollo/client/react";
import { ALL_BOOKS, me} from "../queries";


const Recommended = (props) => {
   const resultUser = useQuery(me, { skip: !props.show })
   const favoriteGenre = resultUser.data?.me?.favoriteGenre
   const resultBooks = useQuery(ALL_BOOKS,{
    variables: {genre: favoriteGenre},
    skip: !props.show || !favoriteGenre,
   })
   if (!props.show) {
    return null
  }
   if (resultUser.loading || resultBooks.loading) {
    return (<div>loading...</div>)
   }
   if (resultUser.error) {
    return <div role="alert">Could not load user: {resultUser.error.message}</div>
   }
   if (resultBooks.error) {
    return <div role="alert">Could not load recommendations: {resultBooks.error.message}</div>
   }
   const recommendedBooks = resultBooks.data?.allBooks || []
   return (
    <div>
      <h2>recommendations</h2>
      <p>books in your favorite genre</p>
      <p>{favoriteGenre}</p>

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