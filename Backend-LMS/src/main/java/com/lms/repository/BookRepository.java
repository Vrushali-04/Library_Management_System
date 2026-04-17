package com.lms.repository;

import java.util.List; 

import org.springframework.data.jpa.repository.JpaRepository;

import com.lms.model.Book;





	public interface BookRepository extends JpaRepository<Book, Integer> {

	    List<Book> findByAuthor(String author);

	    List<Book> findByGenre(String genre);

	    List<Book> findByAvailability(String availability);

	    List<Book> findByTitleContainingIgnoreCase(String title);
	}
